"use strict";

/*
 PHISHING HUNTER
 questions.js

 answer:
 true  = フィッシング・詐欺
 false = フィッシングではない

 ※すべて架空の訓練シナリオ
 ※URLは実際の詐欺サイトへ接続しない
*/

const QUESTIONS = [];

const LEVELS = ["初級", "中級", "上級", "鬼級"];

const CATEGORY_NAMES = {
    mail: "メール",
    sms: "SMS",
    web: "Webサイト",
    phone: "電話"
};

/*
 データ形式：
 [
   問題タイトル,
   表示内容,
   正解,
   解説
 ]
*/

function getScenarioSender(category, item) {
    const scenarioText = `${item[0]} ${item[1]}`;
    const senderRules = [
        [/(警察|逮捕|捜査)/, "警察署"],
        [/(銀行|口座|暗証番号|金融|カード|振込|決済)/, "銀行・カード窓口"],
        [/(税金|税|行政|自治体|役所|給付金|公共施設|防災)/, "自治体窓口"],
        [/(学校|授業|課題|学内|学習|学生|教室)/, "学校事務室"],
        [/(図書館|貸出資料)/, "図書館"],
        [/(病院|診察|医療)/, "医療機関"],
        [/(配送|配達|宅配|荷物|再配達)/, "配送会社"],
        [/(通信会社|通信契約|携帯料金|携帯)/, "通信サービス窓口"],
        [/(取引先)/, "取引先担当者"],
        [/(予約|施設|店舗)/, "予約先の窓口"],
        [/(通販|注文|商品|購入|販売|返金|チケット|イベント)/, "販売・イベント窓口"],
        [/(クラウド|容量|動画|ゲーム|SNS|アカウント|ログイン|認証|セキュリティ|サポート|ウイルス|PC)/, "サービス窓口"]
    ];

    const matchingRule = senderRules.find(([pattern]) => {
        return pattern.test(scenarioText);
    });

    if (matchingRule) {
        return matchingRule[1];
    }

    return category === "phone"
        ? "発信者不明"
        : "サービス窓口";
}

function createQuestionMetadata(category, index, item) {
    const questionNumber = QUESTIONS.length + index + 1;
    const isPhishing = item[2] === true;
    const trainingDomain = "training.example.invalid";
    const sender = getScenarioSender(category, item);
    const receivedDate = `2026-12-${String((index % 28) + 1).padStart(2, "0")}`;

    const metadataByCategory = {
        mail: {
            sender: sender,
            senderAddress: `contact-${questionNumber}@mail.${trainingDomain}`,
            receivedAt: `${receivedDate}T09:${String((index * 3) % 60).padStart(2, "0")}:00+09:00`,
            url: `https://service.${trainingDomain}/case/${questionNumber}`,
            phoneNumber: null,
            callDuration: null
        },
        sms: {
            sender: sender,
            senderAddress: null,
            receivedAt: `${receivedDate}T12:${String((index * 5) % 60).padStart(2, "0")}:00+09:00`,
            url: `https://service.${trainingDomain}/case/${questionNumber}`,
            phoneNumber: null,
            callDuration: null
        },
        web: {
            sender: "ページ運営者",
            senderAddress: null,
            receivedAt: `${receivedDate}T15:${String((index * 7) % 60).padStart(2, "0")}:00+09:00`,
            url: `https://service.${trainingDomain}/case/${questionNumber}`,
            phoneNumber: null,
            callDuration: null
        },
        phone: {
            sender: sender,
            senderAddress: null,
            receivedAt: `${receivedDate}T18:${String((index * 11) % 60).padStart(2, "0")}:00+09:00`,
            url: null,
            phoneNumber: null,
            callDuration: `${30 + (index * 17) % 300}秒`
        }
    };

    const base = metadataByCategory[category] || {
        sender: null,
        senderAddress: null,
        receivedAt: null,
        url: null,
        phoneNumber: null,
        callDuration: null
    };

    base.suspiciousPoints = isPhishing
        ? [
            "緊急性や恐怖心を煽る表現がある",
            "本人確認の名目で機密情報を要求している",
            "別経路で確認できる公式情報との一致を確認できない"
          ]
        : [
            "公式記録または本人が行った操作と一致している",
            "機密情報の追加要求や不自然な送金要求がない"
          ];

    return base;
}

function addQuestions(category, data) {
    data.forEach((item, index) => {
        const metadata = createQuestionMetadata(category, index, item);
        const customMetadata = item[4] && typeof item[4] === "object"
            ? {
                sender: item[4].sender,
                senderAddress: item[4].senderAddress,
                receivedAt: item[4].receivedAt,
                url: item[4].url,
                phoneNumber: item[4].phoneNumber,
                callDuration: item[4].callDuration,
                suspiciousPoints: item[4].suspiciousPoints
            }
            : {};
        Object.keys(customMetadata).forEach((key) => {
            if (typeof customMetadata[key] === "undefined") {
                delete customMetadata[key];
            }
        });

        QUESTIONS.push({
            id: QUESTIONS.length + 1,
            category: category,
            difficulty: LEVELS[
                index < 5 ? 0 :
                index < 12 ? 1 :
                index < 20 ? 2 : 3
            ],
            title: item[0],
            content: item[1],
            answer: item[2],
            explanation: item[3],
            ...metadata,
            ...customMetadata
        });
    });
}


// =====================================
// メール：25問
// =====================================

addQuestions("mail", [

[
"銀行からの緊急通知",
"件名：口座凍結のお知らせ\n\n24時間以内に本人確認を行わない場合、口座を凍結します。\n\n以下のリンクから暗証番号を入力してください。",
true,
"暗証番号の入力を要求し、期限で焦らせています。メール内のリンクではなく、銀行の公式アプリなどから確認しましょう。"
],

[
"学校からの休講連絡",
"件名：明日の授業について\n\n明日の授業は休講となりました。次回の授業は通常どおりです。\n\n【メールとは別に確認した情報】学校の公式ポータルを自分で開くと、同じ休講案内が掲載されています。",
false,
"学校の公式ポータルでも同じ休講案内を確認でき、メールは認証情報や金銭を求めていません。"
],

[
"宅配業者からのメール",
"件名：配達失敗のお知らせ\n\n住所に問題があります。\n\n再配達のため、クレジットカード情報を入力してください。",
true,
"再配達を口実にカード情報を要求しています。配送会社の公式アプリから荷物の状況を確認しましょう。"
],

[
"通販サイトの購入確認",
"件名：ご注文ありがとうございます\n\n先日注文した商品を受け付けました。注文番号と商品名、配送予定日をご案内します。\n\n【メールとは別に確認した情報】自分で公式アプリを開くと、注文履歴にも同じ商品と配送予定日が表示されています。",
false,
"公式アプリの注文履歴と商品・配送予定日が一致し、追加の支払いや認証情報も求めていません。"
],

[
"当選通知",
"件名：100万円当選！\n\nあなたが当選しました。\n\n賞金を受け取るには手数料3万円を送金してください。",
true,
"賞金を受け取る前に手数料の送金を求めるのは危険です。送金せず、当選の事実を公式窓口で確認してください。",
{
    suspiciousPoints: [
        "賞金の受け取り前に手数料の送金を求めています。",
        "先払いには応じず、当選の事実を公式窓口で確認します。"
    ]
}
],

[
"パスワード変更通知",
"先ほど自分でパスワードを変更した直後に届いたメールです。\n\n件名：パスワード変更完了\n\nアカウントのパスワードが変更されました。変更日時：本日 9:15",
false,
"自分で行った変更に対する通知で、追加の情報入力を求めていません。身に覚えがなければ、メール内のリンクを使わず公式アプリから確認します。"
],

[
"捜査に関するメール",
"件名：重要捜査通知\n\nあなたに逮捕状が発行されています。\n\n捜査を停止するため、指定口座へ送金してください。",
true,
"逮捕状を口実に指定口座への送金を要求しています。送金せず、警察の公式窓口へ自分で確認してください。",
{
    suspiciousPoints: [
        "逮捕状を口実に指定口座への送金を要求しています。",
        "相手の指示に従わず、警察の公式窓口へ自分で確認します。"
    ]
}
],

[
"図書館の返却案内",
"件名：貸出資料の返却期限\n\n貸出中の資料の返却期限は12月20日です。返却方法は利用案内をご覧ください。\n\n【メールとは別に確認した情報】自分の図書館アカウントにも、貸出中の資料と同じ返却期限が表示されています。",
false,
"図書館アカウントの貸出情報と返却期限が一致し、機密情報や不自然な支払いも求めていません。"
],

[
"ゲームアカウントの警告",
"件名：アカウント停止予告\n\n今すぐログインしてください。\n\nメール内のリンク先でパスワードと認証コードを入力してください。",
true,
"認証コードまで要求するのは危険な兆候です。公式アプリから確認しましょう。"
],

[
"予約確認メール",
"件名：施設予約の確認\n\n先ほどお申し込みの予約日時は本日15時です。受付時に予約番号をお知らせください。",
false,
"自分で申し込んだ予約の日時と一致しており、追加の個人情報や金銭を求める内容はありません。"
],

[
"税金の未納通知",
"件名：税金未納による差押え予告\n\n本日中に電子マネーを購入し、番号を返信してください。",
true,
"税金の支払いを電子マネー番号の返信で求めています。番号を送らず、公的機関の公式窓口で確認してください。",
{
    suspiciousPoints: [
        "税金の支払いを電子マネー番号の返信で求めています。",
        "期限で急がせる要求には従わず、公的機関の公式窓口で確認します。"
    ]
}
],

[
"学校の課題案内",
"件名：課題提出期限のお知らせ\n\nレポートの提出期限は12月18日です。提出方法は授業で案内したとおりです。\n\n【メールとは別に確認した情報】授業ポータルにも同じ提出期限が掲載されています。",
false,
"授業ポータルにも同じ提出期限が掲載されており、メールはログイン情報や支払いを求めていません。"
],

[
"容量に関する通知",
"件名：保存容量が不足しています\n\nデータを守るため、今すぐカード番号とパスワードを入力してください。",
true,
"容量不足の通知を利用して機密情報を要求しています。"
],

[
"配送完了メール",
"件名：お荷物を配達しました\n\nご注文のお荷物を本日お届けしました。配達日時：本日 14:20\n\n【メールとは別に確認した情報】自分で配送会社の公式アプリを開くと、追跡情報も本日14:20の配達完了になっています。",
false,
"公式アプリの追跡情報と配達日時が一致し、カード情報なども求めていません。"
],

[
"社内手続きの案内",
"件名：全社員の認証情報更新\n\n管理者の指示です。\n\nこのメールに社員IDとパスワードを返信してください。",
true,
"メールへのパスワード返信要求は危険です。組織の正式な手続きで確認しましょう。"
],

[
"イベント日程のお知らせ",
"件名：イベント開催のお知らせ\n\nお申し込みのイベントは12月21日、14時から開催します。会場と受付時間をご確認ください。\n\n【メールとは別に確認した情報】イベント公式サイトの申込履歴にも、同じ開催日時が表示されています。",
false,
"申し込んだイベントの日程案内で、追加の送金や認証情報を要求していません。"
],

[
"端末サポートの連絡",
"件名：ウイルス感染を検出\n\nあなたのPCは感染しています。\n\n遠隔操作ソフトをインストールしてください。",
true,
"突然の感染警告に続けて遠隔操作ソフトの導入を求めています。相手の指示でソフトを入れず、端末メーカーの公式窓口から確認してください。",
{
    suspiciousPoints: [
        "突然の感染警告から遠隔操作ソフトの導入を求めています。",
        "相手の指示でソフトを入れず、端末メーカーの公式窓口から確認します。"
    ]
}
],

[
"定期購読の更新",
"件名：契約更新のお知らせ\n\nご利用中のプランは12月25日に更新予定です。次回の請求額は現在の契約内容に基づきます。",
false,
"契約中のサービスからの通常の更新案内で、パスワードやカード情報の返信を求めていません。"
],

[
"請求書の確認",
"件名：未払い請求書\n\n添付ファイルのマクロを有効にして支払内容を確認してください。",
true,
"請求書の確認を口実に添付ファイルのマクロ実行を求めています。マクロを有効にせず、送信元を既知の連絡先で確認してください。",
{
    suspiciousPoints: [
        "支払内容の確認を口実に、添付ファイルのマクロ実行を求めています。",
        "マクロを有効化せず、送信元を別の既知の連絡先で確認します。"
    ]
}
],

[
"会員登録完了",
"【状況】自分が先ほど公式サイトで会員登録を申し込んだ直後に届いたメールです。\n\n件名：会員登録完了のお知らせ\n\nお申し込みを受け付けました。登録日時と会員番号をご案内します。",
false,
"自分が行った申し込みの完了通知で、追加の機密情報や支払いを求めていません。"
],

[
"セキュリティ確認の案内",
"件名：セキュリティ確認\n\n有名企業のロゴが表示されています。\n\nただし、リンク先は公式サイトと異なるドメインで、認証コードを要求しています。",
true,
"ロゴが本物でも安全とは限りません。リンク先のドメインと認証情報の要求に注意しましょう。"
],

[
"セキュリティ警告の確認",
"自分がタブレットからログインした直後に届いたメールです。\n\n件名：新しい端末からのログイン\n\nアカウントへのログインがありました。日時：本日 09:02",
false,
"自分で行ったログインの通知と一致しており、返信や認証コードの送信を求めていません。"
],

[
"振込先変更の連絡",
"件名：振込先口座の変更\n\n次回のお支払いから振込先を変更します。添付の口座情報をご確認のうえ、今月分を新しい口座へお振り込みください。",
true,
"メールだけで振込先変更を確定させ、添付口座への送金を促す内容です。送金前に、以前から把握している連絡先へ電話して変更の真偽を確認してください。",
{
    suspiciousPoints: [
        "メールで振込先口座の変更と送金を要求しています。",
        "送金前に、以前から把握している連絡先へ別途確認します。"
    ]
}
],

[
"学校の連絡",
"件名：学内システムのメンテナンス\n\n学内システムは12月25日 22時から翌1時まで利用できません。作業中はログインをお控えください。\n\n【メールとは別に確認した情報】学校の公式ポータルにも同じ停止時間が掲載されています。",
false,
"受信日より後のメンテナンス案内で、学校の公式ポータルにも同じ停止時間が掲載されています。個人情報や金銭も求めていません。"
],

[
"認証コードの確認",
"件名：ログインの確認\n\nアカウントを保護するため、リンク先でパスワードとワンタイムコードを入力してください。確認は10分以内に完了してください。",
true,
"パスワードとワンタイムコードをメール内リンクから入力させ、短い期限で急がせています。リンクを使わず、公式アプリから確認してください。"
]

]);


// =====================================
// SMS：25問
// =====================================

addQuestions("sms", [

[
"不在通知",
"お届けに伺いましたが、ご不在でした。\n\n再配達のお申し込みはこちら。\n\n短縮URLが記載されています。\n\n【受信者が別途確認した情報】心当たりの荷物はなく、配送会社の公式アプリにも該当する配達記録はありません。",
true,
"心当たりのない配達通知で、公式アプリにも記録がないまま短縮URLへ誘導しています。リンクを開かず、配送会社の窓口から確認しましょう。",
{
    suspiciousPoints: [
        "心当たりのない配達を理由に、短縮URLへ誘導しています。",
        "公式アプリに記録がないため、リンクを使わず配送会社の窓口で確認します。"
    ]
}
],

[
"認証コード",
"自分でログイン操作を始めると、確認コードがSMSで届きました。\n\nログイン用コードは「482731」です。有効期限は5分です。このコードを他の人に教えないでください。",
false,
"自分で始めたログイン操作に対するコードで、SMSの文面も第三者への共有を禁じています。認証コードは誰にも伝えません。"
],

[
"料金未納",
"携帯料金が未納です。\n\n本日中に電子マネーで支払ってください。",
true,
"携帯料金の支払いに電子マネーを要求し、本日中と急がせています。通信会社の公式窓口から請求状況を確認してください。",
{
    suspiciousPoints: [
        "携帯料金の支払いに電子マネーを要求しています。",
        "期限で急がせる要求には従わず、通信会社の公式窓口で確認します。"
    ]
}
],

[
"病院予約",
"予約した診察は明日10時30分です。ご来院の際は診察券をお持ちください。",
false,
"自分が予約した診察日時と一致する通常のリマインダーで、追加の個人情報や支払いを求めていません。"
],

[
"銀行口座の凍結",
"口座が凍結されます。\n\n今すぐURLから暗証番号を入力してください。",
true,
"SMSのリンクから暗証番号を要求しています。"
],

[
"店舗の受取案内",
"ご注文の商品をご用意できました。営業時間内に店頭の受取カウンターへお越しください。\n\n【SMSとは別に確認した情報】自分で店舗の公式アプリを開くと、注文履歴にも同じ商品が表示されています。",
false,
"店舗の公式アプリの注文履歴と商品が一致し、リンク先へのログインや不自然な支払いも求めていません。"
],

[
"捜査に関する連絡",
"あなたは捜査対象です。\n\n指定口座へ保証金を振り込んでください。",
true,
"捜査を口実に保証金の振込を要求しています。送金せず、警察の公式窓口へ自分で確認してください。",
{
    suspiciousPoints: [
        "捜査対象と告げて指定口座への保証金振込を要求しています。",
        "相手の指示に従わず、警察の公式窓口へ自分で確認します。"
    ]
}
],

[
"学校の連絡",
"明日の集合時刻は8時30分に変更となりました。集合場所はいつもの正門前です。\n\n【SMSとは別に確認した情報】学校の公式連絡アプリにも同じ時刻と場所が掲載されています。",
false,
"学校の公式連絡アプリにも同じ時刻と場所が掲載されており、認証情報や金銭の要求もありません。"
],

[
"賞金当選",
"抽選に当選しました！\n\n受取手数料を送金してください。",
true,
"当選金を受け取る前に手数料の送金を求めています。送金せず、抽選の実施元へ公式窓口から確認してください。",
{
    suspiciousPoints: [
        "当選金の受け取り前に手数料の送金を求めています。",
        "先払いには応じず、抽選の実施元へ公式窓口から確認します。"
    ]
}
],

[
"配達予定",
"ご注文のお荷物は明日お届け予定です。お届け時間帯：14時〜16時\n\n【SMSとは別に確認した情報】自分で配送会社の公式アプリを開くと、同じ時間帯が配達予定として表示されています。",
false,
"公式アプリの配達予定と時間帯が一致し、カード情報などの入力も求めていません。"
],

[
"カード利用に関する通知",
"不正利用を検出しました。\n\nカード番号とセキュリティコードを返信してください。",
true,
"SMSへのカード情報返信要求は危険です。"
],

[
"予約変更通知",
"ご予約の開始時刻は15時に変更となりました。予約番号を受付でお伝えください。\n\n【SMSとは別に確認した情報】自分で予約サービスの公式アプリを開くと、予約履歴にも同じ変更後の時刻が表示されています。",
false,
"公式アプリの予約履歴と変更後の時刻が一致し、追加の個人情報や金銭も求めていません。"
],

[
"認証コードの要求",
"サポート担当者です。\n\n今届いた認証コードをこちらへ返信してください。",
true,
"認証コードを他人に渡すと、アカウントを乗っ取られる危険があります。"
],

[
"サービス停止案内",
"システムメンテナンスのため、12月19日 1時から3時までサービスを利用できません。\n\n【SMSとは別に確認した情報】自分でサービスの公式アプリを開くと、同じ時間帯のメンテナンス告知が掲載されています。",
false,
"サービスの公式アプリにも同じメンテナンス時間が掲載されており、ログインや支払いを要求していません。"
],

[
"給付手続きの案内",
"給付金の受け取りにはATMでの操作が必要です。\n\n担当者の指示に従ってください。",
true,
"給付金の受け取りを理由にATM操作を指示しています。操作せず、自治体の公式案内に記載された窓口で手続き方法を確認してください。",
{
    suspiciousPoints: [
        "給付金の受け取りを理由にATM操作を指示しています。",
        "指示どおりに操作せず、自治体の公式窓口で確認します。"
    ]
}
],

[
"チケット購入確認",
"先ほど購入したチケットを受け付けました。公演日時と座席、注文番号をご案内します。",
false,
"自分で購入したチケットの確認通知で、認証情報や追加送金を求めていません。"
],

[
"ログインに関する通知",
"海外からログインされました。\n\n確認のため、このURLでパスワードを入力してください。心当たりがない場合は10分以内に手続きしてください。",
true,
"海外ログインを知らせて不安をあおり、URLからのパスワード入力を10分以内に求めています。リンクを開かず、公式アプリを自分で開いて確認してください。"
],

[
"公共施設の予約",
"ご予約の施設は明日ご利用いただけます。受付で予約番号をお知らせください。",
false,
"自分が申し込んだ施設予約のリマインダーで、機密情報や不自然な支払いは要求されていません。"
],

[
"配送先の確認",
"配送先住所に問題があります。\n\n再配達のためカード情報を登録してください。",
true,
"再配達を口実にカード情報を要求しています。"
],

[
"ログイン確認",
"自分でログインした直後に届きました。端末：スマートフォン、日時：本日 12:34",
false,
"自分で行ったログインの通知と一致しており、パスワードや認証コードの返信を求めていません。"
],

[
"契約状況の案内",
"通信契約が停止されます。\n\nリンク先で銀行口座の暗証番号を入力してください。",
true,
"通信契約の確認に銀行の暗証番号を要求するのは不自然です。"
],

[
"学校の行事案内",
"学校行事の日程が12月22日に変更となりました。集合場所と持ち物は前回の案内から変更ありません。\n\n【SMSとは別に確認した情報】学校の公式ポータルにも同じ日程変更が掲載されています。",
false,
"学校の公式ポータルにも同じ日程変更が掲載されており、個人情報や金銭の要求もありません。"
],

[
"本人確認の案内",
"本人確認が必要です。\n\nリンク先のドメインは公式サイトと1文字違いです。",
true,
"リンク先は公式サイトと1文字違いの別ドメインです。リンクを開かず、公式サイトを自分で開いて確認してください。",
{
    suspiciousPoints: [
        "リンク先が公式サイトと1文字違いの別ドメインです。",
        "メッセージ内のリンクを使わず、公式サイトを自分で開いて確認します。"
    ]
}
],

[
"店舗の順番案内",
"受付番号A-18のお客様、順番が近づいています。店内でお待ちください。",
false,
"自分が店舗で受け付けた番号に対する順番案内で、リンクや認証情報の入力を求めていません。"
],

[
"返金手続きの案内",
"返金手続きが必要です。\n\n返金を受けるにはATMで指定された操作を行ってください。",
true,
"返金を理由にATMでの操作を指示しています。操作せず、購入先の公式窓口から返金状況を確認してください。",
{
    suspiciousPoints: [
        "返金を受けるためとしてATM操作を指示しています。",
        "ATMでは操作せず、購入先の公式窓口から確認します。"
    ]
}
]

]);


// =====================================
// Webサイト：25問
// =====================================

addQuestions("web", [

[
"銀行口座の確認画面",
"銀行の案内に記載されたドメイン：aoba-bank.invalid\n\nアドレス欄：https://account.aoba-bank-check.invalid/secure/login\n\nページには「口座確認」と表示され、口座番号、暗証番号、認証コードの入力欄があります。",
true,
"案内に記載されたドメインとアドレス欄のドメインが異なります。暗証番号と認証コードも求めているため、入力せず銀行の窓口へ確認してください。",
{ url: "https://account.aoba-bank-check.invalid/secure/login" }
],

[
"施設予約ページ",
"施設の利用案内に記載されたドメイン：reserve.sakuraba-park.invalid\n\n保存したブックマークから開いたページのアドレス欄：https://reserve.sakuraba-park.invalid/account/reservations\n\n予約一覧には、先週申し込んだ施設と利用日時が表示されています。",
false,
"アドレス欄のドメインは施設の利用案内に記載されたものと一致し、予約内容も自分の申し込みと合っています。追加の支払いや不自然な情報要求もありません。",
{ url: "https://reserve.sakuraba-park.invalid/account/reservations" }
],

[
"オンラインストアの商品ページ",
"販売元の案内に記載されたドメイン：shop.koharu-market.invalid\n\nアドレス欄：https://shop-koharu-market-sale.invalid/item/284\n\n人気商品が通常価格の95%引きで、支払いは個人口座への銀行振込のみです。ページ内に販売事業者の住所や連絡先は見当たりません。",
true,
"販売元の案内とページのドメインが異なり、極端な値引き、個人口座への振込、事業者情報の欠落も重なっています。購入や送金は避けてください。",
{
    url: "https://shop-koharu-market-sale.invalid/item/284",
    suspiciousPoints: [
        "案内に記載されたドメインとページのドメインが異なります。",
        "極端な値引きに加え、個人口座への振込を求め、事業者情報も見当たりません。"
    ]
}
],

[
"学校ポータル",
"学校の配布資料に記載されたドメイン：portal.hoshizora-school.invalid\n\nアドレス欄：https://portal.hoshizora-school.invalid/classes/next-week\n\n授業ポータルには来週の時間割と教室が表示され、休講のお知らせも掲載されています。",
false,
"アドレス欄は学校の配布資料に記載されたドメインと一致し、表示内容も授業予定の案内です。暗証番号や送金を求める不自然な要求はありません。",
{ url: "https://portal.hoshizora-school.invalid/classes/next-week" }
],

[
"クラウドサービスのログイン画面",
"サービスの利用案内に記載されたドメイン：login.sora-cloud.invalid\n\nメールのリンクから開いたページのアドレス欄：https://login.sora-cloud-center.invalid/verify\n\n「容量を維持するには本日中に確認」と表示され、パスワードと認証コードの入力を求めています。",
true,
"アドレス欄は案内に記載されたドメインと異なり、期限を切ってパスワードと認証コードを入力させようとしています。メールのリンクは使わず、保存済みのアプリなどから確認します。",
{ url: "https://login.sora-cloud-center.invalid/verify" }
],

[
"図書館の利用ページ",
"自治体の施設一覧に記載された図書館ドメイン：library.midori-city.invalid\n\n自治体のページから開いたアドレス欄：https://library.midori-city.invalid/my/loans\n\n貸出中の資料と返却期限が表示されています。",
false,
"自治体の施設一覧とアドレス欄のドメインが一致し、ページ内容も貸出情報の確認です。不自然な情報入力や支払いは求められていません。",
{ url: "https://library.midori-city.invalid/my/loans" }
],

[
"動画サービスの利用ページ",
"サービスのヘルプに記載されたドメイン：watch.kotori-video.invalid\n\nアドレス欄：https://watch.kotori-video-billing.invalid/start\n\n無料視聴を始めるには、カード番号と銀行暗証番号を入力してくださいと表示されています。",
true,
"アドレス欄のドメインはサービスのヘルプに記載されたものと異なります。無料視聴に銀行暗証番号まで要求する点も不自然です。",
{ url: "https://watch.kotori-video-billing.invalid/start" }
],

[
"イベントチケットの販売ページ",
"主催者の配布案内に記載された販売ドメイン：tickets.hibiki-festival.invalid\n\n案内から開いたページのアドレス欄：https://tickets.hibiki-festival.invalid/order/731\n\n公演日時、座席、料金が表示され、購入後に注文番号が発行されました。",
false,
"アドレス欄のドメインは主催者の配布案内と一致し、購入した公演内容と注文番号も一致しています。追加の認証情報や不自然な送金要求はありません。",
{ url: "https://tickets.hibiki-festival.invalid/order/731" }
],

[
"給付手続きの案内ページ",
"市の給付案内に記載されたドメイン：benefit.suzunone-city.invalid\n\nページのアドレス欄：https://benefit-suzunone-city.invalid/receive\n\n「給付金の受け取りには本人確認が必要」と表示され、電子マネーの番号を入力する欄があります。",
true,
"アドレス欄のドメインは市の給付案内に記載されたものと異なり、給付金の手続きで電子マネー番号を要求しています。入力せず、市の案内から窓口を確認してください。",
{
    url: "https://benefit-suzunone-city.invalid/receive",
    suspiciousPoints: [
        "市の案内に記載されたドメインとは異なるページです。",
        "給付金の受け取りに電子マネー番号を要求しています。"
    ]
}
],

[
"運行情報のページ",
"駅に掲示された案内のドメイン：traffic.hoshi-rail.invalid\n\n案内から開いたページのアドレス欄：https://traffic.hoshi-rail.invalid/status\n\n路線ごとの遅延状況と更新時刻が表示されています。",
false,
"アドレス欄のドメインは駅の案内に記載されたものと一致し、ページは運行情報の閲覧のみを提供しています。ログインや支払いも求められていません。",
{ url: "https://traffic.hoshi-rail.invalid/status" }
],

[
"端末情報の確認画面",
"端末メーカーのサポート案内に記載されたドメイン：support.kotori-device.invalid\n\n警告画面のアドレス欄：https://support-kotori-device-alert.invalid/scan\n\n「ウイルス感染。端末を保護するには、表示された番号へ今すぐ電話してください」と表示されています。",
true,
"アドレス欄のドメインは端末メーカーの案内に記載されたものと異なります。感染を断定して電話を急がせる表示も疑わしく、画面の番号には連絡しないでください。",
{
    url: "https://support-kotori-device-alert.invalid/scan",
    suspiciousPoints: [
        "メーカーの案内と異なるドメインで、感染を断定しています。",
        "警告画面から電話を急がせています。画面の番号には連絡せず、公式窓口で確認します。"
    ]
}
],

[
"公共施設の案内ページ",
"自治体の施設案内に記載されたドメイン：facility.suzunone-city.invalid\n\nアドレス欄：https://facility.suzunone-city.invalid/guide\n\n公共施設の住所、開館時間、休館日が掲載されています。",
false,
"アドレス欄は自治体の施設案内に記載されたドメインと一致し、掲載内容も施設情報です。認証情報や金銭を求める箇所はありません。",
{ url: "https://facility.suzunone-city.invalid/guide" }
],

[
"サービスのアカウント画面",
"サービスの会員案内に記載されたドメイン：account.nemu-service.invalid\n\nアドレス欄：https://account.nemu-services.invalid/session/renew\n\nおなじみのロゴと配色で「セッションを更新してください」と表示され、パスワードの再入力を求めています。",
true,
"アドレス欄のドメインは会員案内に記載されたものと異なります。ロゴや画面デザインだけで判断せず、案内にあるドメインを基準にしてください。",
{ url: "https://account.nemu-services.invalid/session/renew" }
],

[
"学習教材のページ",
"学校の教材案内に記載されたドメイン：learn.hoshizora-school.invalid\n\n授業ポータルから開いたアドレス欄：https://learn.hoshizora-school.invalid/course/materials\n\n講義資料と課題の説明が掲載されています。提出期限は来週です。",
false,
"アドレス欄のドメインは学校の教材案内と一致し、表示内容も授業資料です。課題の確認に不要な認証情報や支払いは求めていません。",
{ url: "https://learn.hoshizora-school.invalid/course/materials" }
],

[
"支払い確認画面",
"店舗の支払い案内に記載されたドメイン：pay.koharu-market.invalid\n\nアドレス欄：https://pay-koharu-market-check.invalid/confirm\n\n注文を確定する画面で、カード番号、暗証番号、認証コードをすべて入力するよう求めています。",
true,
"アドレス欄のドメインは店舗の案内と異なり、カード番号に加えて暗証番号と認証コードまで要求しています。入力せず、店舗の案内から注文状況を確認してください。",
{
    url: "https://pay-koharu-market-check.invalid/confirm",
    suspiciousPoints: [
        "店舗の案内と異なるドメインで支払い情報を求めています。",
        "カード番号に加えて暗証番号と認証コードまで要求しています。"
    ]
}
],

[
"オンラインショップのページ",
"ショップの注文案内に記載されたドメイン：shop.koharu-market.invalid\n\nお気に入りから開いたアドレス欄：https://shop.koharu-market.invalid/account/orders\n\n販売事業者の連絡先と、先日注文した商品の履歴が表示されています。",
false,
"アドレス欄のドメインは注文案内と一致し、お気に入りから開いたページに事業者情報と自分の注文履歴があります。追加の支払い要求もありません。",
{ url: "https://shop.koharu-market.invalid/account/orders" }
],

[
"SNSアカウントの確認画面",
"SNSの利用案内に記載されたドメイン：account.tori-social.invalid\n\nメッセージ内のリンクから開いたページのアドレス欄：https://account-tori-social.invalid/verify\n\nSNSのロゴと「アカウントを保護するためログインしてください」という表示があります。",
true,
"アドレス欄のドメインはSNSの利用案内に記載されたものと異なります。ロゴにかかわらず、メッセージ内のリンクでパスワードを入力しないでください。",
{ url: "https://account-tori-social.invalid/verify" }
],

[
"イベント参加案内ページ",
"参加案内に記載されたイベントドメイン：entry.hibiki-festival.invalid\n\n申し込み時に開いたページのアドレス欄：https://entry.hibiki-festival.invalid/attendee\n\n受付開始時刻、会場、登録済みの参加区分が表示されています。",
false,
"アドレス欄は参加案内に記載されたドメインと一致し、表示内容も申し込み済みの情報です。追加の送金や認証情報は求められていません。",
{ url: "https://entry.hibiki-festival.invalid/attendee" }
],

[
"本人確認の案内ページ",
"銀行の利用案内に記載されたドメイン：secure.aoba-bank.invalid\n\nページのアドレス欄：https://secure.aoba-bank-id.invalid/urgent-check\n\n「本日中に本人確認をしないと口座を停止します」と表示され、ログインを促しています。",
true,
"アドレス欄のドメインは銀行の利用案内と異なり、口座停止をほのめかして手続きを急がせています。ページを閉じ、案内に記載された窓口から確認してください。",
{
    url: "https://secure.aoba-bank-id.invalid/urgent-check",
    suspiciousPoints: [
        "銀行の案内に記載されたものとは異なるドメインです。",
        "口座停止をほのめかして、本日中の手続きを急がせています。"
    ]
}
],

[
"防災情報のページ",
"自治体の防災案内に記載されたドメイン：bosai.suzunone-city.invalid\n\n案内から開いたアドレス欄：https://bosai.suzunone-city.invalid/map\n\n地域の避難所と防災マップ、更新日が掲載されています。",
false,
"アドレス欄は自治体の防災案内に記載されたドメインと一致し、閲覧内容も防災情報です。個人情報や金銭を求めていません。",
{ url: "https://bosai.suzunone-city.invalid/map" }
],

[
"HTTPS接続のサイト",
"金融サービスの利用案内に記載されたドメイン：account.kirameki-finance.invalid\n\nアドレス欄：https://account.kirameki-finance-verify.invalid/login\n\n鍵のマークがあり、ログイン画面では暗証番号とワンタイムコードの入力を求めています。",
true,
"アドレス欄は利用案内に記載されたドメインと異なります。HTTPSや鍵のマークは通信を暗号化する表示で、運営者の正当性を示すものではありません。暗証番号とコードも入力しないでください。",
{ url: "https://account.kirameki-finance-verify.invalid/login" }
],

[
"サービスの設定画面",
"サービスの設定案内に記載されたドメイン：settings.kotori-cloud.invalid\n\nブラウザーのアドレス欄：https://settings.kotori-cloud.invalid/account/notifications\n\n通知方法と現在の登録設定が表示され、変更を保存するボタンがあります。",
false,
"アドレス欄のドメインは設定案内に記載されたものと一致し、ページには登録済みの設定が表示されています。不自然な認証情報や支払いの要求もありません。",
{ url: "https://settings.kotori-cloud.invalid/account/notifications" }
],

[
"求人応募ページ",
"求人案内に記載された応募先ドメイン：jobs.haru-work.invalid\n\nアドレス欄：https://jobs-haru-work-entry.invalid/apply\n\n応募フォームには「採用枠の確保に保証金が必要」とあり、振込先の入力欄があります。ページ内に運営会社の住所や連絡先は見当たりません。",
true,
"アドレス欄は求人案内の応募先ドメインと異なります。応募前の保証金要求と事業者情報の欠落もあり、送金せず募集元へ別経路で確認してください。",
{ url: "https://jobs-haru-work-entry.invalid/apply" }
],

[
"注文履歴ページ",
"ショップの利用案内に記載された注文ページのドメイン：orders.koharu-market.invalid\n\nアドレス欄：https://orders.koharu-market.invalid/history\n\n会員ページに、過去に注文した商品と配送状況が表示されています。",
false,
"アドレス欄のドメインは利用案内の記載と一致し、注文履歴と配送状況も自分の記録です。カード情報の再入力や追加送金は求められていません。",
{ url: "https://orders.koharu-market.invalid/history" }
],

[
"金融サービスのページ",
"金融サービスの案内に記載されたドメイン：account.kirameki-finance.invalid\n\nアドレス欄：https://account.kirameki-finance-help.invalid/security\n\n見慣れた配色の画面に「不正利用を止めるため」と表示され、銀行暗証番号とワンタイムコードを求めています。",
true,
"アドレス欄は金融サービスの案内に記載されたドメインと異なります。見た目だけで判断せず、暗証番号とワンタイムコードは入力しないでください。",
{ url: "https://account.kirameki-finance-help.invalid/security" }
]

]);


// =====================================
// 電話：25問
// =====================================

addQuestions("phone", [

[
"捜査についての電話",
"『あなたに逮捕状が出ています。逮捕を避けるには指定口座へ送金してください』",
true,
"逮捕状を口実に指定口座への送金を要求しています。送金せず、警察の公式窓口へ自分で確認してください。",
{
    suspiciousPoints: [
        "逮捕状を口実に指定口座への送金を要求しています。",
        "相手の指示に従わず、警察の公式窓口へ自分で確認します。"
    ]
}
],

[
"病院の予約確認",
"病院から「明日の診察は10時30分のご予約です。変更があれば受付へご連絡ください」と電話がありました。",
false,
"自分が予約した診察日時を伝える通常の確認で、個人情報や金銭を求めていません。"
],

[
"口座に関する電話",
"『口座を守るため、暗証番号と認証コードを教えてください』",
true,
"電話で暗証番号や認証コードを要求するのは危険です。"
],

[
"学校からの連絡",
"学校から「明日の授業は教室変更となり、開始時刻は予定どおりです」と連絡がありました。\n\n【通話とは別に確認した情報】学校の公式連絡アプリにも同じ教室変更が掲載されています。",
false,
"学校の公式連絡アプリにも同じ教室変更が掲載されており、認証情報や金銭を求めていません。"
],

[
"還付金の電話",
"『税金が戻ります。今すぐATMへ行って操作してください』",
true,
"還付金を理由にATM操作を急がせています。操作せず、税務署や自治体の公式窓口へ自分で確認してください。",
{
    suspiciousPoints: [
        "還付金を口実にATM操作を指示しています。",
        "相手の指示で操作せず、税務署や自治体の公式窓口で確認します。"
    ]
}
],

[
"店舗からの確認",
"予約した店舗から「本日のご予約は18時です。ご来店が遅れる場合はご連絡ください」と電話がありました。",
false,
"予約した店舗から日時を知らせる内容で、金銭や認証情報を求めていません。"
],

[
"PCサポートの案内",
"『PCがウイルス感染しています。遠隔操作ソフトを入れてください』",
true,
"突然の電話で遠隔操作を要求するのは危険です。"
],

[
"配送会社の確認",
"配送会社から「お荷物のお届け時間は明日の午後を予定しています。ご都合が悪ければ再調整できます」と電話がありました。",
false,
"注文した荷物の時間帯を知らせる連絡で、カード情報や不自然な支払いを求めていません。"
],

[
"家族を装う電話",
"『電話番号が変わった。事故を起こしたから今すぐお金を振り込んで』",
true,
"電話番号変更と事故を口実に、緊急の振込を要求しています。送金せず、以前から知っている番号へ家族に連絡してください。",
{
    suspiciousPoints: [
        "電話番号が変わったと告げ、事故を口実に緊急送金を要求しています。",
        "相手が伝えた番号にはかけ直さず、以前から知っている連絡先で確認します。"
    ]
}
],

[
"施設の利用確認",
"予約施設から「ご利用時間は14時からです。受付で予約番号をお伝えください」と電話がありました。",
false,
"予約した施設の利用時間を案内しており、追加の個人情報や支払いを求めていません。"
],

[
"架空請求の電話",
"『未払い料金があります。今日中に電子マネーで払ってください』",
true,
"未払いを口実に、今日中の電子マネー支払いを要求しています。電子マネーを購入せず、契約先の公式窓口で請求を確認してください。",
{
    suspiciousPoints: [
        "未払い料金の名目で電子マネーによる支払いを要求しています。",
        "今日中と急がせる要求には従わず、契約先の公式窓口で確認します。"
    ]
}
],

[
"学校行事の確認",
"学校から「行事の集合は8時30分、正門前です。持ち物は前回の案内どおりです」と電話がありました。\n\n【通話とは別に確認した情報】学校の公式ポータルにも同じ集合時刻と場所が掲載されています。",
false,
"学校の公式ポータルにも同じ集合時刻と場所が掲載されており、認証情報や金銭を求めていません。"
],

[
"投資勧誘",
"『絶対に儲かります。元本保証なので今すぐ送金してください』",
true,
"利益や元本を保証すると断言し、今すぐ送金するよう求めています。送金せず、登録状況や商品内容を公的な情報で確認してください。",
{
    suspiciousPoints: [
        "絶対に儲かる、元本保証と利益を断言しています。",
        "判断を急がせて送金を求めています。"
    ]
}
],

[
"公共施設からの連絡",
"自分で自治体の案内に掲載された番号へ電話し、予約した施設の利用日時を問い合わせました。担当者から受付時間の案内がありました。",
false,
"自分で調べた自治体の窓口へ発信して予約の案内を受けており、機密情報や送金を求められていません。"
],

[
"契約状況の案内",
"『契約が停止されます。銀行口座の暗証番号を教えてください』",
true,
"通信契約の確認を理由に銀行暗証番号を求めています。"
],

[
"注文商品の確認",
"店舗から「ご注文の商品は明日入荷予定です。入荷後に受け取り方法をご案内します」と電話がありました。",
false,
"自分が注文した商品の入荷予定に関する案内で、金銭や認証情報を要求していません。"
],

[
"給付手続きの案内",
"『給付金を受け取るため、指定口座へ手数料を送金してください』",
true,
"給付金の受け取りを理由に、指定口座への手数料送金を求めています。送金せず、自治体の公式窓口で手続き方法を確認してください。",
{
    suspiciousPoints: [
        "給付金の受け取り前に手数料の送金を求めています。",
        "指定口座へ送金せず、自治体の公式窓口で確認します。"
    ]
}
],

[
"図書館からの電話",
"図書館から「貸出中の資料の返却期限は12月20日です。返却ポストもご利用いただけます」と電話がありました。",
false,
"貸出資料の返却期限と方法を伝える内容で、個人情報や金銭を求めていません。"
],

[
"セキュリティ確認の電話",
"『あなたの認証コードが必要です。今すぐ読み上げてください』",
true,
"認証コードを第三者へ渡してはいけません。"
],

[
"予約変更の連絡",
"予約先から「ご予約の開始時刻が15時に変更となりました。予約番号はそのままお使いいただけます」と電話がありました。",
false,
"予約時刻の変更を伝える内容で、追加の機密情報や支払いを求めていません。"
],

[
"捜査への協力依頼",
"『捜査に協力してください。誰にも相談せず、資産を安全な口座へ移してください』",
true,
"誰にも相談しないよう求めたうえで、資産を別口座へ移すよう指示しています。移動せず、警察の公式窓口へ自分で確認してください。",
{
    suspiciousPoints: [
        "秘密にするよう求め、資産を別口座へ移すよう指示しています。",
        "資産を移動せず、警察の公式窓口へ自分で確認します。"
    ]
}
],

[
"契約内容の問い合わせ",
"自分で契約書に記載された窓口へ電話し、更新日を問い合わせました。担当者は更新日を案内し、暗証番号などは尋ねませんでした。",
false,
"契約書に記載された番号へ自分から発信し、通常の契約情報だけを確認しています。"
],

[
"口座情報に関する電話",
"『不正送金を防ぐため、今から届く認証コードを教えてください。急いでください』",
true,
"緊急性を強調して認証コードを盗もうとしています。"
],

[
"予約サービスの確認",
"予約サービスの窓口に自分から電話し、予約日時を確認しました。担当者から予約番号と日時の案内がありました。",
false,
"自分から問い合わせた窓口で予約内容を確認しており、暗証番号や送金を求められていません。"
],

[
"複数人によるなりすまし",
"最初に警察を名乗る人物、次に銀行担当者を名乗る人物が登場しました。\n\n『捜査のため、全財産を指定口座へ移してください』と要求しています。",
true,
"警察と銀行の担当者を名乗る複数人が、捜査を口実に全財産の移動を要求しています。送金せず、それぞれの公式窓口へ自分で確認してください。",
{
    suspiciousPoints: [
        "複数の担当者を名乗る人物が登場し、捜査を口実に全財産の移動を求めています。",
        "指定口座へ送金せず、警察や銀行の公式窓口へ自分で確認します。"
    ]
}
]

]);


// =====================================
// データ検証
// =====================================

(function validateQuestions() {

    const expected = {
        mail: 25,
        sms: 25,
        web: 25,
        phone: 25
    };

    const ids = new Set();

    QUESTIONS.forEach((q) => {

        if (ids.has(q.id)) {
            throw new Error(
                "問題IDが重複しています: " + q.id
            );
        }

        ids.add(q.id);

        if (
            typeof q.title !== "string" ||
            typeof q.content !== "string" ||
            typeof q.answer !== "boolean" ||
            typeof q.explanation !== "string"
        ) {
            throw new Error(
                "問題データが不正です: " + q.id
            );
        }

    });

    Object.keys(expected).forEach((category) => {

        const count = QUESTIONS.filter(
            q => q.category === category
        ).length;

        if (count !== expected[category]) {
            throw new Error(
                category + " の問題数が不正です: " + count
            );
        }

    });

    if (QUESTIONS.length !== 100) {
        throw new Error(
            "問題数が100問ではありません"
        );
    }

    console.log(
        "PHISHING HUNTER: 100問読み込み完了"
    );

})();


// =====================================
// script.js から利用する共通関数
// =====================================

function getQuestions(category = "all", count = 10) {

    let pool = QUESTIONS.filter(q => {
        return category === "all" ||
               q.category === category;
    });

    // Fisher-Yates シャッフル
    for (let i = pool.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [pool[i], pool[j]] = [pool[j], pool[i]];

    }

    const requested = Number(count);

    const safeCount = Number.isFinite(requested)
        ? Math.max(0, Math.floor(requested))
        : 0;

    return pool.slice(
        0,
        Math.min(safeCount, pool.length)
    );
}


// =====================================
// 難易度別・間違えた問題・ジャンル成績
// =====================================

function getQuestionsByDifficulty(difficulty, category = "all", count = 0) {
    const aliases = {
        beginner: "初級",
        easy: "初級",
        intermediate: "中級",
        medium: "中級",
        advanced: "上級",
        hard: "上級",
        expert: "鬼級",
        extreme: "鬼級"
    };
    const normalized =
        typeof difficulty === "string"
            ? (aliases[difficulty.toLowerCase()] || difficulty)
            : difficulty;

    let pool = QUESTIONS.filter(q => {
        return q.difficulty === normalized &&
            (category === "all" || q.category === category);
    });

    const safeCount = count === undefined || count === null
        ? 0
        : Math.max(0, Math.floor(Number(count) || 0));

    if (safeCount > 0) {
        pool = pool.slice(0, Math.min(safeCount, pool.length));
    }

    return pool;
}

function getWrongQuestions(wrongIds, category = "all") {
    let ids = [];

    if (Array.isArray(wrongIds)) {
        wrongIds.forEach((item) => {
            if (typeof item === "number") {
                ids.push(item);
            } else if (item && typeof item === "object") {
                const explicitlyWrong =
                    item.isCorrect === false ||
                    item.correct === false ||
                    item.wrong === true ||
                    item.incorrect === true;
                if (explicitlyWrong) {
                    const id = item.questionId ?? item.id;
                    if (typeof id === "number") {
                        ids.push(id);
                    }
                }
            }
        });
    } else if (wrongIds && typeof wrongIds === "object") {
        if (Array.isArray(wrongIds.wrongIds)) {
            ids = wrongIds.wrongIds;
        } else if (Array.isArray(wrongIds.incorrectIds)) {
            ids = wrongIds.incorrectIds;
        } else if (Array.isArray(wrongIds.questionIds)) {
            ids = wrongIds.questionIds;
        } else {
            Object.keys(wrongIds).forEach((key) => {
                if (wrongIds[key] === false) {
                    const id = Number(key);
                    if (Number.isInteger(id)) {
                        ids.push(id);
                    }
                }
            });
        }
    }

    const idSet = new Set(ids.map(Number).filter(Number.isInteger));
    return QUESTIONS.filter(q =>
        idSet.has(q.id) &&
        (category === "all" || q.category === category)
    );
}

function getGenreStatistics(results) {
    const categories = ["all", "mail", "sms", "web", "phone"];
    const stats = {};

    categories.forEach((category) => {
        stats[category] = {
            total: 0,
            correct: 0,
            incorrect: 0,
            accuracy: 0,
            accuracyRate: 0
        };
    });

    if (!Array.isArray(results)) {
        return stats;
    }

    results.forEach((result) => {
        if (!result || typeof result !== "object") {
            return;
        }

        const question =
            typeof result.questionId === "number"
                ? QUESTIONS.find(q => q.id === result.questionId)
                : typeof result.id === "number"
                    ? QUESTIONS.find(q => q.id === result.id)
                    : null;
        const category = result.category ||
            (question ? question.category : null);
        const isCorrect =
            result.isCorrect === true ||
            result.correct === true ||
            result.answerCorrect === true;

        if (!isCorrect && result.isCorrect !== false &&
            result.correct !== false &&
            result.answerCorrect !== false) {
            return;
        }

        const categoriesToUpdate =
            category && stats[category]
                ? ["all", category]
                : ["all"];

        categoriesToUpdate.forEach((key) => {
            stats[key].total++;
            if (isCorrect) {
                stats[key].correct++;
            } else {
                stats[key].incorrect++;
            }
        });
    });

    categories.forEach((category) => {
        const value = stats[category];
        const accuracy = value.total === 0
            ? 0
            : Math.round((value.correct / value.total) * 100);
        value.accuracy = accuracy;
        value.accuracyRate = accuracy;
    });

    return stats;
}

// 互換性と用途別の読みやすさのために、同等の別名を提供する
const getQuestionsByLevel = getQuestionsByDifficulty;
const getMissedQuestions = getWrongQuestions;
const getIncorrectQuestions = getWrongQuestions;
const analyzeGenrePerformance = getGenreStatistics;
const getCategoryStatistics = getGenreStatistics;