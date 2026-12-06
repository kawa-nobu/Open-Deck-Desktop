const { contextBridge, ipcRenderer, webFrame } = require('electron');
contextBridge.exposeInMainWorld("opd_system", {
    async get_column_posts_settings(column_type) {
        const result = await ipcRenderer.invoke('get_column_posts_settings', { type: column_type });
        return result;
    },
    async get_column_posts_settings() {
        const result = await ipcRenderer.invoke('get_public_opd_settings');
        return result;
    },
    open_default_browser(url) {
        ipcRenderer.send('open_default_browser', url);
        return true;
    },
    text_review(str) {
        const result = ipcRenderer.invoke('start_text_review', { text: str });
        return result;
    },
    open_media_viewer(media_info, selected_index) {
        ipcRenderer.send('open_media_viewer', media_info, selected_index);
        return true;
    },
});
//ユーティリティ関連
(async () => {
    const settings = await ipcRenderer.invoke('get_public_opd_settings');

    async function removeShareTracker() {
        if (!['x.com', 'twitter.com', 'localhost'].includes(location.hostname)) return;

        //URLから除去対象のパラメータを取り除く
        const TARGET_PARAMS = "s|a";
        const PARAM_PATTERN = new RegExp(`[?&](?:${TARGET_PARAMS})=[^&#]*`, "g");
        const cleanText = (text) =>
            text.replace(
                /https?:\/\/(?:[\w-]+\.)*(?:x|twitter)\.com(?![\w-]|\.[\w-])\S*/gi,
                (url) => url.replace(PARAM_PATTERN, "").replace(/^([^?#]*)&/, "$1?"),
            );

        /* navigator.clipboard.writeText()のパターン(新クライアントで使われる) */
        const originalWriteText = Clipboard.prototype.writeText;
        Clipboard.prototype.writeText = function (text) {
            return originalWriteText.call(this, cleanText(String(text)));
        };

        /* document.execCommand()のパターン(新クライアントで使われる) */
        const originalExecCommand = Document.prototype.execCommand;
        Document.prototype.execCommand = function (...commandArguments) {
            const isCopyCommand = String(commandArguments[0]).toLowerCase() === "copy";
            const selectedText = isCopyCommand ? getSelection().toString() : "";
            const cleanedText = cleanText(selectedText);

            //copy以外や書き換えが不要な場合は元のexecCommandに任せる
            if (cleanedText === selectedText) {
                return originalExecCommand.apply(this, commandArguments);
            }

            //Clipboard APIにアップグレードしてコピーする
            originalWriteText
                .call(navigator.clipboard, cleanedText)
                .catch((error) => console.warn("writeText failed:", error));

            return true;
        };
    };

    //リンクコピー時にトラッキングパラメータを削除する
    if (settings.is_remove_share_tracker) webFrame.executeJavaScript(`(${removeShareTracker.toString()})()`);

})();

//マウスのサイドボタン(戻る/進む)の動作を追加する
const isSide = (e) => e.button === 3 || e.button === 4;

function onSideButton(e) {
    if (!isSide(e)) return;
    e.stopImmediatePropagation();
    if (e.type.startsWith('pointer')) return; // preventDefault すると mouseup が発生しなくなる
    e.preventDefault();
    if (e.type === 'mouseup') e.button === 3 ? history.back() : history.forward();
}

addEventListener('pointerdown', onSideButton, true);
addEventListener('pointerup', onSideButton, true);
addEventListener('mousedown', onSideButton, true);
addEventListener('mouseup', onSideButton, true);
addEventListener('auxclick', onSideButton, true);