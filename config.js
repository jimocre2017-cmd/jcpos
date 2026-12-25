// POSの接続先（公開してよい値だけ。お客様の情報は、登録した端末の鍵がないと取り出せない）
window.JCPOS_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbziLnCPczEQZorPq7f7OQAG5C2Zn9iSqwe8UlSPV5r4fl6kn8B0nbzuXHXuwPrmcbFF/exec', // 「アプリ版API」デプロイのURL（…/exec）。空の時は端末に保存済みの接続先を使う
  GOOGLE_CLIENT_ID: '1057798151030-k4mlpn62g6fmqdeqn9013an2t41ujfid.apps.googleusercontent.com'
};
