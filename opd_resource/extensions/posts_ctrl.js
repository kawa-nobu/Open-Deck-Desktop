/* 各ポストの表示制御などを行う */
class OpdPostsController {
    constructor() {
        this.Init = async (column_webview) => {
            //非表示用CSS追加
            column_webview.insertCSS(`div[opd_hide_tweet]{display:none !important;} li[opd_hide_tweet]{visibility: hidden; height: 1px; min-height: 0; padding: 0; border: 0; overflow: hidden;}`);
            //ヘルパースクリプト追加
            column_webview.executeJavaScript(await opd_system.posts_ctrl_script());
        }
    }
}