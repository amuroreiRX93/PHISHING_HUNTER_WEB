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
"件名：明日の授業について\n\n明日の授業は休講です。\n\nこの連絡は学校の公式ポータルにも掲載されており、内容が一致しています。",
false,
"公式ポータルで同じ情報を確認できています。リンクや添付ファイルを使わずに確認できたことが重要です。"
],

[
"宅配業者からのメール",
"件名：配達失敗のお知らせ\n\n住所に問題があります。\n\n再配達のため、クレジットカード情報を入力してください。",
true,
"再配達を口実にカード情報を要求しています。配送会社の公式アプリから荷物の状況を確認しましょう。"
],

[
"通販サイトの購入確認",
"件名：ご注文ありがとうございます\n\n注文番号と購入商品の一覧です。\n\n自分で注文した商品であり、公式アプリの購入履歴とも一致しています。",
false,
"実際の注文履歴と一致しています。ただし、購入確認メールを装った詐欺もあるため、メール内のリンクだけを信用しないことが大切です。"
],

[
"当選通知",
"件名：100万円当選！\n\nあなたが当選しました。\n\n賞金を受け取るには手数料3万円を送金してください。",
true,
"賞金の受け取りを理由に先払いを要求する典型的な詐欺の手口です。"
],

[
"パスワード変更通知",
"件名：パスワード変更完了\n\n先ほど行ったパスワード変更が完了しました。\n\n公式アプリのセキュリティ履歴にも変更記録があります。",
false,
"本人の操作と公式サービスの記録が一致しています。身に覚えのない変更なら、公式窓口に確認してください。"
],

[
"捜査に関するメール",
"件名：重要捜査通知\n\nあなたに逮捕状が発行されています。\n\n捜査を停止するため、指定口座へ送金してください。",
true,
"逮捕状を口実に金銭を要求しています。警察を名乗る詐欺を疑い、公式の相談窓口へ確認しましょう。"
],

[
"図書館の返却案内",
"件名：貸出資料の返却期限\n\n借りている本の返却期限が近づいています。\n\n図書館の公式利用者ページでも同じ期限を確認できました。",
false,
"公式ページで貸出情報と期限を確認できています。"
],

[
"ゲームアカウントの警告",
"件名：アカウント停止予告\n\n今すぐログインしてください。\n\nメール内のリンク先でパスワードと認証コードを入力してください。",
true,
"認証コードまで要求するのは危険な兆候です。公式アプリから確認しましょう。"
],

[
"予約確認メール",
"件名：施設予約の確認\n\n予約日時：15時\n\n自分が行った予約と一致し、公式予約ページでも確認できています。",
false,
"本人が行った予約と公式記録が一致しているため、正常な通知と判断できます。"
],

[
"税金の未納通知",
"件名：税金未納による差押え予告\n\n本日中に電子マネーを購入し、番号を返信してください。",
true,
"税金の支払いを装って電子マネーの番号を要求しています。公的機関の公式窓口に確認しましょう。"
],

[
"学校の課題案内",
"件名：課題提出期限のお知らせ\n\n課題の締切が近づいています。\n\n学校の学習管理システムにも同じ案内があります。",
false,
"学習管理システムで確認できているため、正常な連絡です。"
],

[
"容量に関する通知",
"件名：保存容量が不足しています\n\nデータを守るため、今すぐカード番号とパスワードを入力してください。",
true,
"容量不足の通知を利用して機密情報を要求しています。"
],

[
"配送完了メール",
"件名：お荷物を配達しました\n\n自分が注文した商品の配送完了通知です。\n\n配送会社の公式アプリにも同じ記録があります。",
false,
"注文と配送履歴が一致しています。"
],

[
"社内手続きの案内",
"件名：全社員の認証情報更新\n\n管理者の指示です。\n\nこのメールに社員IDとパスワードを返信してください。",
true,
"メールへのパスワード返信要求は危険です。組織の正式な手続きで確認しましょう。"
],

[
"イベント日程のお知らせ",
"件名：イベント開催のお知らせ\n\n参加登録したイベントの日程が届きました。\n\n主催者の公式サイトにも同じ内容があります。",
false,
"主催者の公式情報と一致しています。"
],

[
"端末サポートの連絡",
"件名：ウイルス感染を検出\n\nあなたのPCは感染しています。\n\n遠隔操作ソフトをインストールしてください。",
true,
"突然の感染警告と遠隔操作ソフトの導入要求は危険です。"
],

[
"定期購読の更新",
"件名：契約更新のお知らせ\n\n利用中のサービスの更新日です。\n\n公式アカウント画面でも更新予定を確認できています。",
false,
"契約情報を公式画面で確認できています。"
],

[
"請求書の確認",
"件名：未払い請求書\n\n添付ファイルのマクロを有効にして支払内容を確認してください。",
true,
"請求書を口実にマクロの有効化を要求するのは危険です。添付ファイルを開かず確認しましょう。"
],

[
"会員登録完了",
"件名：会員登録完了のお知らせ\n\n先ほど登録したサービスからの通知です。\n\n公式サイトの会員情報にも登録が反映されています。",
false,
"本人の操作と公式サイトの情報が一致しています。"
],

[
"セキュリティ確認の案内",
"件名：セキュリティ確認\n\n有名企業のロゴが表示されています。\n\nただし、リンク先は公式サイトと異なるドメインで、認証コードを要求しています。",
true,
"ロゴが本物でも安全とは限りません。リンク先のドメインと認証情報の要求に注意しましょう。"
],

[
"セキュリティ警告の確認",
"件名：新しい端末からのログイン\n\n自分が別の端末でログインした直後の通知です。\n\n公式アプリのログイン履歴とも一致しています。",
false,
"本人の操作と公式履歴が一致しています。"
],

[
"振込先変更の連絡",
"件名：振込先口座の変更\n\nいつもの取引先を名乗っていますが、突然別口座への振込を要求しています。\n\n既知の連絡先に電話すると、変更していないと確認できました。",
true,
"取引先のなりすましが確認されています。振込先変更は別経路で確認することが重要です。"
],

[
"学校の連絡",
"件名：学内システムのメンテナンス\n\nメンテナンス予定が通知されました。\n\n学校の公式掲示と一致し、追加の個人情報も要求されていません。",
false,
"公式掲示で内容を確認できています。"
],

[
"認証コードの確認",
"件名：本人確認の最終段階\n\n公式サイトと似た画面へ誘導されました。\n\nそこではパスワードとワンタイムコードの両方を要求しています。\n\n公式アプリには確認依頼がありません。",
true,
"偽ログイン画面で認証情報を盗もうとしている可能性が高いです。"
]

]);


// =====================================
// SMS：25問
// =====================================

addQuestions("sms", [

[
"不在通知",
"荷物を届けましたが不在でした。\n\n再配達はこちら。\n\n短縮URLが記載されています。\n\n配送会社の公式アプリには配送記録がありません。",
true,
"身に覚えのない不在通知と短縮URLの組み合わせは危険です。"
],

[
"認証コード",
"先ほど自分でログイン操作を行いました。\n\nSMSで認証コードが届きました。\n\n公式アプリの認証画面で使用します。",
false,
"本人が開始した認証操作に対応しています。コードは他人に教えないでください。"
],

[
"料金未納",
"携帯料金が未納です。\n\n本日中に電子マネーで支払ってください。",
true,
"電子マネーでの緊急支払いを要求する不審な通知です。"
],

[
"病院予約",
"明日の診察予約のお知らせです。\n\n自分が予約した日時と一致し、病院の公式予約ページでも確認できています。",
false,
"公式予約情報と一致しています。"
],

[
"銀行口座の凍結",
"口座が凍結されます。\n\n今すぐURLから暗証番号を入力してください。",
true,
"SMSのリンクから暗証番号を要求しています。"
],

[
"店舗の受取案内",
"注文商品の受け取り準備ができました。\n\n公式アプリの注文履歴にも受取可能と表示されています。",
false,
"公式アプリで確認できています。"
],

[
"捜査に関する連絡",
"あなたは捜査対象です。\n\n指定口座へ保証金を振り込んでください。",
true,
"捜査を口実に金銭を要求しています。"
],

[
"学校の連絡",
"明日の集合時刻が変更されました。\n\n学校の公式連絡システムでも同じ案内を確認しました。",
false,
"公式連絡システムで内容が一致しています。"
],

[
"賞金当選",
"抽選に当選しました！\n\n受取手数料を送金してください。",
true,
"当選金を受け取る前に手数料を要求する詐欺です。"
],

[
"配達予定",
"注文した荷物が明日届く予定です。\n\n配送会社の公式アプリにも同じ予定が表示されています。",
false,
"配送予定を公式アプリで確認できています。"
],

[
"カード利用に関する通知",
"不正利用を検出しました。\n\nカード番号とセキュリティコードを返信してください。",
true,
"SMSへのカード情報返信要求は危険です。"
],

[
"予約変更通知",
"予約した施設の開始時刻が変更されました。\n\n公式予約ページにも変更が反映されています。",
false,
"公式ページと一致しています。"
],

[
"認証コードの要求",
"サポート担当者です。\n\n今届いた認証コードをこちらへ返信してください。",
true,
"認証コードを他人に渡すと、アカウントを乗っ取られる危険があります。"
],

[
"サービス停止案内",
"利用中のサービスが一時停止します。\n\n公式アプリのお知らせにも同じ停止時間が掲載されています。",
false,
"公式アプリで停止予定を確認できています。"
],

[
"給付手続きの案内",
"給付金の受け取りにはATMでの操作が必要です。\n\n担当者の指示に従ってください。",
true,
"給付金を口実にATM操作を要求する詐欺が疑われます。"
],

[
"チケット購入確認",
"チケットの購入が完了しました。\n\n公式販売サイトの購入履歴と一致しています。",
false,
"本人の購入履歴と一致しています。"
],

[
"ログインに関する通知",
"海外からログインされました。\n\n確認のため、このURLでパスワードを入力してください。\n\n公式アプリの通知履歴には該当情報がありません。",
true,
"不安をあおって偽ログイン画面へ誘導しています。"
],

[
"公共施設の予約",
"予約した施設の利用日が近づいています。\n\n公式予約ページにも同じ予約があります。",
false,
"公式予約情報と一致しています。"
],

[
"配送先の確認",
"配送先住所に問題があります。\n\n再配達のためカード情報を登録してください。",
true,
"再配達を口実にカード情報を要求しています。"
],

[
"ログイン確認",
"先ほど自分で行ったログインについて確認通知が届きました。\n\n公式サービスの履歴とも一致しています。",
false,
"本人の操作と公式履歴が一致しています。"
],

[
"契約状況の案内",
"通信契約が停止されます。\n\nリンク先で銀行口座の暗証番号を入力してください。",
true,
"通信契約の確認に銀行の暗証番号を要求するのは不自然です。"
],

[
"学校の行事案内",
"学校行事の日程変更です。\n\n学校の公式ポータルにも同じ変更が掲載されています。",
false,
"公式情報で変更を確認できています。"
],

[
"本人確認の案内",
"本人確認が必要です。\n\nリンク先のドメインは公式サイトと1文字違いです。",
true,
"正規ドメインに似せた偽サイトへ誘導する手口です。"
],

[
"店舗の順番案内",
"受付した店舗から順番が近づいたとの通知です。\n\n公式受付ページでも同じ受付番号を確認できています。",
false,
"受付情報が公式ページと一致しています。"
],

[
"返金手続きの案内",
"返金手続きが必要です。\n\n返金を受けるにはATMで指定された操作を行ってください。",
true,
"返金を装ってATM操作を指示する詐欺が疑われます。"
]

]);


// =====================================
// Webサイト：25問
// =====================================

addQuestions("web", [

[
"銀行口座の確認画面",
"銀行のロゴが表示されています。\n\nURLは公式ドメインと異なります。\n\n口座番号、暗証番号、認証コードを要求しています。",
true,
"ロゴだけでは本物と判断できません。URLと要求内容を確認しましょう。"
],

[
"施設予約ページ",
"自分で保存していた公式サイトのブックマークからアクセスしました。\n\n予約情報も本人の記録と一致しています。",
false,
"自分で確認済みの公式サイトからアクセスしています。"
],

[
"オンラインストアの商品ページ",
"人気商品が通常価格の95%引きです。\n\n支払い方法は個人口座への銀行振込のみです。\n\n販売事業者の情報も確認できません。",
true,
"極端な値引きや不自然な振込先は偽通販サイトの兆候です。"
],

[
"学校ポータル",
"学校から案内された公式URLを自分で入力してアクセスしました。\n\n授業情報が表示されています。",
false,
"学校から正式に案内されたURLを使用しています。"
],

[
"クラウドサービスのログイン画面",
"URLの文字列が正規サービスに似ています。\n\nメールのリンクから開くと、認証コードを要求されました。",
true,
"類似ドメインを使った認証情報の窃取が疑われます。"
],

[
"図書館の利用ページ",
"自治体の公式サイトから図書館ページへ移動しました。\n\n貸出情報が正しく表示されています。",
false,
"自治体の公式サイトからアクセスしています。"
],

[
"動画サービスの利用ページ",
"無料視聴を始めるには、カード番号と銀行暗証番号の両方が必要と表示されています。",
true,
"サービス利用に銀行暗証番号を要求するのは危険です。"
],

[
"イベントチケットの販売ページ",
"主催者の公式サイトから案内された正規販売ページです。\n\n購入内容も公式アカウントに記録されています。",
false,
"主催者の案内と購入履歴を確認できています。"
],

[
"給付手続きの案内ページ",
"公的機関を名乗るサイトです。\n\n給付金の受け取りに電子マネーの番号を要求しています。",
true,
"公的給付金を口実に電子マネーを要求しています。"
],

[
"運行情報のページ",
"鉄道会社の公式サイトから運行情報ページを開きました。\n\n運行情報を閲覧するだけで、個人情報の入力はありません。",
false,
"公式サイトから運行情報を確認しています。"
],

[
"端末情報の確認画面",
"画面に『ウイルス感染！』と表示され、指定の電話番号へ今すぐ電話するよう要求しています。",
true,
"偽の警告画面を使ったサポート詐欺の典型的な手口です。"
],

[
"公共施設の案内ページ",
"自治体の公式サイトから公共施設の案内ページを開きました。\n\n住所と開館時間が掲載されています。",
false,
"公式サイトの情報ページです。"
],

[
"サービスのアカウント画面",
"見た目は有名サービスと同じです。\n\nしかしURLのドメインが異なり、パスワードの再入力を要求しています。",
true,
"見た目の再現だけでは安全性を判断できません。"
],

[
"学習教材のページ",
"学校の公式ポータルから教材ページを開きました。\n\n教材を閲覧できます。",
false,
"学校の公式ポータルからアクセスしています。"
],

[
"支払い確認画面",
"支払い確認のため、カード番号、暗証番号、認証コードをすべて入力するよう求めています。",
true,
"複数の機密情報をまとめて要求する危険な画面です。"
],

[
"オンラインショップのページ",
"自分で入力した正規URLからアクセスしました。\n\n販売事業者情報と購入履歴を確認できています。",
false,
"正規URLと購入履歴を確認しています。"
],

[
"SNSアカウントの確認画面",
"SNSのロゴが表示されています。\n\nリンク先はSNSの公式ドメインではありません。",
true,
"偽ログイン画面で認証情報を盗む手口が疑われます。"
],

[
"イベント参加案内ページ",
"イベント主催者の公式ページから参加案内を確認しています。\n\n登録済みの内容と一致しています。",
false,
"公式ページの案内と登録内容が一致しています。"
],

[
"本人確認の案内ページ",
"『本人確認をしないと口座停止』と表示されています。\n\n公式サイトとは異なるドメインです。",
true,
"緊急性を強調し、偽サイトへ誘導する手口です。"
],

[
"防災情報のページ",
"自治体の公式サイトから防災情報を確認しています。\n\n避難所や防災マップが掲載されています。",
false,
"自治体の公式情報ページです。"
],

[
"HTTPS接続のサイト",
"URLはhttpsで始まっています。\n\nしかしドメインは公式サイトに似せた別の文字列です。\n\nログイン情報を要求しています。",
true,
"HTTPSは通信の暗号化を示すもので、サイトの正当性を保証しません。"
],

[
"サービスの設定画面",
"公式アプリから開いた設定画面です。\n\n登録済みの設定内容が表示されています。",
false,
"公式アプリ内の設定画面です。"
],

[
"求人応募ページ",
"応募する前に保証金を振り込むよう要求しています。\n\n運営会社の情報も確認できません。",
true,
"求人を装った金銭要求が疑われます。"
],

[
"注文履歴ページ",
"自分で公式サイトへアクセスしました。\n\n過去の注文内容が正しく表示されています。",
false,
"公式サイトで本人の注文履歴を確認しています。"
],

[
"金融サービスのページ",
"正規サービスに酷似したデザインです。\n\nURLは別ドメインで、銀行暗証番号とワンタイムコードを要求しています。",
true,
"デザインの模倣と認証情報の要求が組み合わされた危険なケースです。"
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
"警察を名乗って送金を要求する詐欺が疑われます。"
],

[
"病院の予約確認",
"自分が予約した病院から確認の電話です。\n\n個人情報の追加要求はなく、電話を切った後に公式窓口へかけ直して予約内容も確認できました。",
false,
"公式窓口で予約内容を確認できています。"
],

[
"口座に関する電話",
"『口座を守るため、暗証番号と認証コードを教えてください』",
true,
"電話で暗証番号や認証コードを要求するのは危険です。"
],

[
"学校からの連絡",
"授業時間の変更についての電話です。\n\n学校の公式ポータルにも同じ変更が掲載されています。",
false,
"公式ポータルで情報を確認できています。"
],

[
"還付金の電話",
"『税金が戻ります。今すぐATMへ行って操作してください』",
true,
"還付金を口実にATM操作を指示する詐欺が疑われます。"
],

[
"店舗からの確認",
"予約した店舗からの電話です。\n\n予約時間を確認するだけで、金銭や認証情報の要求はありません。\n\n公式窓口へのかけ直しでも内容が一致しました。",
false,
"公式窓口で予約内容を確認できています。"
],

[
"PCサポートの案内",
"『PCがウイルス感染しています。遠隔操作ソフトを入れてください』",
true,
"突然の電話で遠隔操作を要求するのは危険です。"
],

[
"配送会社の確認",
"荷物についての連絡です。\n\n一度電話を切り、配送会社の公式窓口へ問い合わせると、同じ配送案件を確認できました。",
false,
"公式窓口で配送案件を確認できています。"
],

[
"家族を装う電話",
"『電話番号が変わった。事故を起こしたから今すぐお金を振り込んで』",
true,
"家族を装い緊急送金を要求する詐欺が疑われます。"
],

[
"施設の利用確認",
"予約施設から利用時間についての連絡です。\n\n公式予約システムにも同じ変更が反映されています。",
false,
"公式予約情報と一致しています。"
],

[
"架空請求の電話",
"『未払い料金があります。今日中に電子マネーで払ってください』",
true,
"身に覚えのない料金と電子マネー要求は詐欺の兆候です。"
],

[
"学校行事の確認",
"学校行事の集合時間についての電話です。\n\n公式ポータルにも同じ集合時間が掲載されています。",
false,
"公式情報で確認できています。"
],

[
"投資勧誘",
"『絶対に儲かります。元本保証なので今すぐ送金してください』",
true,
"確実な利益を保証する投資勧誘には注意が必要です。"
],

[
"公共施設からの連絡",
"予約した公共施設からの利用確認です。\n\n自治体の公式窓口へかけ直し、内容が一致しました。",
false,
"公式窓口で予約を確認できています。"
],

[
"契約状況の案内",
"『契約が停止されます。銀行口座の暗証番号を教えてください』",
true,
"通信契約の確認を理由に銀行暗証番号を求めています。"
],

[
"注文商品の確認",
"注文した商品について店舗から確認の電話です。\n\n公式注文履歴にも同じ確認事項が掲載されています。",
false,
"公式注文履歴と一致しています。"
],

[
"給付手続きの案内",
"『給付金を受け取るため、指定口座へ手数料を送金してください』",
true,
"給付金を口実に手数料を要求する詐欺が疑われます。"
],

[
"図書館からの電話",
"貸出資料についての連絡です。\n\n図書館の公式窓口へかけ直して、貸出情報を確認できました。",
false,
"公式窓口で貸出情報を確認できています。"
],

[
"セキュリティ確認の電話",
"『あなたの認証コードが必要です。今すぐ読み上げてください』",
true,
"認証コードを第三者へ渡してはいけません。"
],

[
"予約変更の連絡",
"予約したサービスから変更の電話です。\n\n公式アカウントにも変更内容が反映されています。",
false,
"公式アカウントで変更内容を確認できています。"
],

[
"捜査への協力依頼",
"『捜査に協力してください。誰にも相談せず、資産を安全な口座へ移してください』",
true,
"秘密保持を強要し、資産移動を指示するのは危険な兆候です。"
],

[
"契約内容の問い合わせ",
"自分から公式サイトに掲載された番号へ電話しました。\n\n契約内容の確認だけで、暗証番号などの要求はありません。",
false,
"自分で確認した公式窓口へ発信しています。"
],

[
"口座情報に関する電話",
"『不正送金を防ぐため、今から届く認証コードを教えてください。急いでください』",
true,
"緊急性を強調して認証コードを盗もうとしています。"
],

[
"予約サービスの確認",
"自分で公式窓口に電話し、予約日時を確認しました。\n\n登録済みの内容と一致しています。",
false,
"公式窓口への本人発信で予約内容を確認しています。"
],

[
"複数人によるなりすまし",
"最初に警察を名乗る人物、次に銀行担当者を名乗る人物が登場しました。\n\n『捜査のため、全財産を指定口座へ移してください』と要求しています。",
true,
"複数の役割を演じて信用させる詐欺が疑われます。送金せず、公式窓口へ確認しましょう。"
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