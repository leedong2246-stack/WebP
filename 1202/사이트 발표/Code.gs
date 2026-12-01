/**
 * 웹 앱 접속 시 index.html 반환
 */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('연간 목표 & 카운트다운 플래너')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * 시트 가져오기 (Users, Buckets 자동 생성)
 */
function getSheet(sheetName) {
  const ss = SpreadsheetApp.openById("1fEUpO2aBlEigORAuqIFoK0ywRSTm1_rFYpuMb0uX5X8");
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    if (sheetName === 'Users') {
      sheet.appendRow(['아이디', '비밀번호', '이름']);
    } else if (sheetName === 'Buckets') {
      sheet.appendRow(['ID', '사용자아이디', '연도', '목표', '완료여부']);
    }
  }
  return sheet;
}

/**
 * 1. 아이디 중복 확인
 */
function checkUserId(userId) {
  if (!userId || userId.trim() === '') {
    return { available: false, message: '아이디를 입력해 주세요.' };
  }
  const sheet = getSheet('Users');
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === userId.trim()) {
      return { available: false, message: '이미 사용 중인 아이디입니다.' };
    }
  }
  return { available: true, message: '사용 가능한 아이디입니다!' };
}

/**
 * 2. 회원가입
 */
function registerUser(userId, password, name) {
  const sheet = getSheet('Users');
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === userId) {
      return { success: false, message: '이미 존재하는 아이디입니다.' };
    }
  }

  sheet.appendRow([userId, password, name]);
  return { success: true, message: '회원가입이 완료되었습니다! 로그인해 주세요.' };
}

/**
 * 3. 로그인
 */
function loginUser(userId, password) {
  const sheet = getSheet('Users');
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === userId && String(data[i][1]) === String(password)) {
      return { success: true, userId: data[i][0], name: data[i][2] };
    }
  }
  return { success: false, message: '아이디 또는 비밀번호가 일치하지 않습니다.' };
}

/**
 * 4. 특정 사용자 & 특정 연도의 목표 불러오기
 */
function getBuckets(userId, year) {
  const sheet = getSheet('Buckets');
  const data = sheet.getDataRange().getValues();
  const buckets = [];

  for (let i = 1; i < data.length; i++) {
    if (data[i][1] === userId && Number(data[i][2]) === Number(year)) {
      buckets.push({
        id: data[i][0],
        text: data[i][3],
        completed: data[i][4] === true || data[i][4] === 'TRUE'
      });
    }
  }
  return buckets;
}

/**
 * 5. 목표 추가하기
 */
function addBucket(userId, year, text) {
  const sheet = getSheet('Buckets');
  const id = new Date().getTime();
  sheet.appendRow([id, userId, Number(year), text, false]);
  return getBuckets(userId, year);
}

/**
 * 6. 목표 완료/취소 토글
 */
function toggleBucket(userId, year, id) {
  const sheet = getSheet('Buckets');
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] == id && data[i][1] === userId) {
      const currentStatus = data[i][4] === true || data[i][4] === 'TRUE';
      sheet.getRange(i + 1, 5).setValue(!currentStatus);
      break;
    }
  }
  return getBuckets(userId, year);
}

/**
 * 7. 목표 삭제하기
 */
function deleteBucket(userId, year, id) {
  const sheet = getSheet('Buckets');
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] == id && data[i][1] === userId) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
  return getBuckets(userId, year);
}
