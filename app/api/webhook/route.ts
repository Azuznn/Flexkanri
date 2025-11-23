import { NextRequest, NextResponse } from 'next/server';
import { WebhookEvent, TextMessage } from '@line/bot-sdk';
import crypto from 'crypto';

const CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET || '';
const GAS_ENDPOINT = process.env.GAS_ENDPOINT || '';

const KEYWORDS = ['参加', '不参加', '出席', '欠席'];

function validateSignature(body: string, signature: string): boolean {
  const hash = crypto
    .createHmac('SHA256', CHANNEL_SECRET)
    .update(body)
    .digest('base64');
  return hash === signature;
}

function extractKeywords(text: string): string[] {
  const found: string[] = [];
  KEYWORDS.forEach(keyword => {
    if (text.includes(keyword)) {
      found.push(keyword);
    }
  });
  return found;
}

async function sendToSpreadsheet(data: {
  userName: string;
  timestamp: string;
  keywords: string[];
  message: string;
}) {
  if (!GAS_ENDPOINT) {
    console.error('GAS_ENDPOINT is not set');
    return;
  }

  try {
    const response = await fetch(GAS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      console.error('Failed to send to GAS:', await response.text());
    }
  } catch (error) {
    console.error('Error sending to GAS:', error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get('x-line-signature');
    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 });
    }

    const body = await req.text();

    if (!validateSignature(body, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const { events } = JSON.parse(body);

    for (const event of events as WebhookEvent[]) {
      if (event.type === 'message' && event.message.type === 'text') {
        const message = event.message as TextMessage;
        const text = message.text;

        const keywords = extractKeywords(text);

        if (keywords.length > 0) {
          let userName = 'Unknown User';

          if (event.source.type === 'user') {
            userName = event.source.userId;
          } else if (event.source.type === 'group') {
            userName = event.source.userId || 'Group User';
          }

          const timestamp = new Date(event.timestamp).toISOString();

          await sendToSpreadsheet({
            userName,
            timestamp,
            keywords,
            message: text,
          });

          console.log('Extracted keywords:', keywords, 'from user:', userName);
        }
      }
    }

    return NextResponse.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
