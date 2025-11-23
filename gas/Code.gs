// Google Apps Script コード
// このコードをGoogle Apps Scriptエディタにコピーしてください

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // スプレッドシートを開く
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // ヘッダーがない場合は追加
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['日時', 'ユーザー名', 'キーワード', 'メッセージ']);
    }

    // データを追加
    const timestamp = new Date(data.timestamp);
    const formattedTime = Utilities.formatDate(timestamp, 'Asia/Tokyo', 'yyyy/MM/dd HH:mm:ss');
    const keywords = data.keywords.join(', ');

    sheet.appendRow([
      formattedTime,
      data.userName,
      keywords,
      data.message
    ]);

    return ContentService.createTextOutput(JSON.stringify({
      status: 'success'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    Logger.log('Error: ' + error.toString());
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'ok',
    message: 'LINE Bot Aggregator GAS endpoint is running'
  })).setMimeType(ContentService.MimeType.JSON);
}
