const prototype_version = false;
//
console.log("Welcome to Open-Deck!");
if(prototype_version){
    console.log("%cOpen-Deck Prototype", "background:#a1f4ff;padding:5px;border-radius:5px", `Version:`);
}else{
    console.log("%cOpen-Deck", "background:#a1f4ff;padding:5px;border-radius:5px", `Version:`);
}
//
const url_path = new URL(location.href);
let is_shift_pressed = false;
let profile_store;
let last_load_profile = 0;
let opd_media_viewer = null;
let opd_media_viewer_handler = null;
const ui_icon_define = {
    banner_hide:"icon/banner_hide.svg",
    top_bar_hide:"icon/top_hide.svg",
    column_move:"icon/column_move.svg",
    column_close:"icon/column_close.svg",
    column_settings: "icon/settings.svg",
    column_pin:"icon/pin.svg",
    column_pinned:"icon/pinned.svg",
    column_widesize:"icon/column_w_size.svg",
    column_add_1:"icon/column_add_1st.svg",
    column_add_2:"icon/column_add_2nd.svg",
    add_post_column:"icon/post.svg",
    add_timeline_column:"icon/tl_column.svg",
    add_notification_column:"icon/notice_column.svg",
    add_explore_column:"icon/exp_column.svg",
    column_single_rack:"icon/single_view.svg",
    column_second_rack:"icon/second_view.svg",
    profile_save:"icon/profile_save.svg",
    profile_delete:"icon/profile_delete.svg",
    change_session:"icon/select_session.svg",
    session_manager:"icon/session_namager.svg",
    system_settings: "icon/settings.svg",
    text_review:"icon/text_review.svg",
    forward:"icon/forward.svg",
    next:"icon/next.svg",
    download:"icon/download.svg",
    hashtag_restore:"icon/hashtag_restore.svg",
    misskey:"icon/misskey.svg",
    bluesky:"icon/bluesky.svg",
}
const new_client_tweet_visible_ctrl_selectors = {
    //引用を除く(従来の仕様に従い、引用ポストは中身に関係なく非表示にする)
    text_only: 'li:has(> [data-href] :is(a[data-engagement-action="media"], video, [data-slot="embedded-tweet-frame"])){visibility: hidden; height: 1px; min-height: 0; padding: 0; border: 0; overflow: hidden;} li > div > [data-href]:has(a[data-engagement-action="media"], video, [data-slot="embedded-tweet-frame"]){display: none;} li > div:has(> [data-href]){min-height: 1px;}',
    media_only: 'li:has([data-href]):not(:has(a[data-engagement-action="media"], video)), li:has([data-slot="embedded-tweet-frame"]){visibility: hidden; height: 1px; min-height: 0; padding: 0; border: 0; overflow: hidden;} li > div > [data-href]:not(:has(a[data-engagement-action="media"], video)){display: none;} li > div:has(> [data-href]){min-height: 1px;}',
    //引用を含む(本人・引用元のどちらかにメディアがあれば「メディアあり」として判定する)
    text_only_quote: 'li:has(> [data-href] :is(a[data-engagement-action="media"], video)){visibility: hidden; height: 1px; min-height: 0; padding: 0; border: 0; overflow: hidden;} li > div > [data-href]:has(a[data-engagement-action="media"], video){display: none;} li > div:has(> [data-href]){min-height: 1px;}',
    media_only_quote: 'li:has([data-href]):not(:has(a[data-engagement-action="media"], video)){visibility: hidden; height: 1px; min-height: 0; padding: 0; border: 0; overflow: hidden;} li > div > [data-href]:not(:has(a[data-engagement-action="media"], video)){display: none;} li > div:has(> [data-href]){min-height: 1px;}',
}
const tweet_visible_ctrl_selectors = {
    //引用を除く(従来の仕様に従い、引用ポストは中身に関係なく非表示にする)
    text_only: `${new_client_tweet_visible_ctrl_selectors.text_only}` + 'div[data-testid="cellInnerDiv"]:has([data-testid="tweetPhoto"], [data-testid="videoPlayer"], [data-testid="videoComponent"], div[role="link"][tabindex="0"] [data-testid="Tweet-User-Avatar"]){visibility: hidden; height: 0;}',
    media_only: `${new_client_tweet_visible_ctrl_selectors.media_only}` + 'div[data-testid="cellInnerDiv"]:has([data-testid="tweet"]):not(:has([data-testid="tweetPhoto"], [data-testid="videoPlayer"], [data-testid="videoComponent"])), div[data-testid="cellInnerDiv"]:has(div[role="link"][tabindex="0"] [data-testid="Tweet-User-Avatar"]){visibility: hidden; height: 0;}',
    //引用を含む(本人・引用元のどちらかにメディアがあれば「メディアあり」として判定する)
    text_only_quote: `${new_client_tweet_visible_ctrl_selectors.text_only_quote}` + 'div[data-testid="cellInnerDiv"]:has([data-testid="tweetPhoto"], [data-testid="videoPlayer"], [data-testid="videoComponent"]){visibility: hidden; height: 0;}',
    media_only_quote: `${new_client_tweet_visible_ctrl_selectors.media_only_quote}` + 'div[data-testid="cellInnerDiv"]:has([data-testid="tweet"]):not(:has([data-testid="tweetPhoto"], [data-testid="videoPlayer"], [data-testid="videoComponent"])){visibility: hidden; height: 0;}',
}
//トップ非表示時の新クライアント向け矢印ボタンCSS
//矢印ボタンの表示位置調整機能実装に向けて用意している
const hide_top_arrow_css = `
[data-top-chrome] button:has([data-icon^="icon-arrow-left"]) {
visibility: visible;
filter: none;
width: 48px;
height: 48px;
font-size: 24px;
background: #7f7f7f59;
border: 1px solid #7f7f7f80;
}`;

//トップ非表示時のヘッダー非表示CSS
//ユーザーページなどでヘッダーが残る問題に対処する
const hide_top_profile_header_css = `div:has(> section):has(> div [role="tablist"]) > :not(section), div:has(> section[role="region"]):has([data-testid="UserName"]) > div, div:has(> a[href$="/header_photo"]) > :not(:has(> section)), main section div:has(> ul) > :not(ul), main section div:has(> div > div > a[href^="/i/lists/"]:is([href*="/members"], [href$="/subscribers"])){display:none;} main > div > :first-child:has([data-icon="icon-chevron-left-md"]){height:1px;overflow:hidden;}`;
//旧クライアントでリストのヘッダーを非表示にする
const hide_old_list_header_css = `div[data-testid="cellInnerDiv"]:has(button[aria-describedby], div[data-testid="UserAvatar-Container-unknown"]):not(:has(article[tabindex="-1"], [data-testid="listCell"])){display:none;}`;
//旧クライアントで自分の作成した、画像未設定リストのヘッダーを非表示にする
const hide_old_top_mine_list_header_css = `[data-testid="primaryColumn"] > div > div:nth-child(3) > div:first-child > div:not([role], :only-child, [role] + div){display:none;}`;
//新クライアントで旧クライアントデザインを戻した際のバナー非表示
const hide_new_client_repair_banner_css = `[data-app-frame-nav] { display: none !important; } :root { --opd-sidebar-on: 0 !important; }`;
//UNIX時間分秒変換
function unix_time_mmss(input){
    const date = new Date(input * 1000);
    return date.toLocaleTimeString();
}
//ショートカットキー用に shift キーが押されていることを検出
document.addEventListener('keydown', (event) => {
    if (event.key === 'Shift') is_shift_pressed = true;
});
document.addEventListener('keyup', (event) => {
    if (event.key === 'Shift') is_shift_pressed = false;
});
//ランダム文字列生成
function random_string(){
    return crypto.randomUUID().replace(/(-|[0-9])/g, "");
}
//ストレージの書き込み監視(主にAPIリミット監視に使う)
let api_limit_obj = null;
let api_limit_dsc_obj = {time_line:"", recommend_timeline:"", search:""};
opd_system.opd_api_limit(function(api_access_limit){
    if(api_access_limit != undefined){
        api_limit_obj = api_access_limit;
        const api_linit_status_btn = document.querySelector("#api_limit_status");
        if(api_linit_status_btn != null){
            let timeline_limit_percentage = 100;
            let recommend_timeline_limit_percentage = 100;
            let search_limit_percentage = 100;
            if(api_limit_obj.time_line.remaining != null){
                timeline_limit_percentage = api_limit_obj.time_line.remaining / api_limit_obj.time_line.limit * 100;
                api_limit_dsc_obj.time_line = `タイムライン:${api_limit_obj.time_line.remaining}/${api_limit_obj.time_line.limit}-${unix_time_mmss(api_limit_obj.time_line.reset_unix_time)}\r\n`;
            }else{
                //初期状態
            }
            if(api_limit_obj.recommend_timeline.remaining != null){
                recommend_timeline_limit_percentage = api_limit_obj.recommend_timeline.remaining / api_limit_obj.recommend_timeline.limit * 100;
                api_limit_dsc_obj.recommend_timeline = `タイムライン(おすすめ):${api_limit_obj.recommend_timeline.remaining}/${api_limit_obj.recommend_timeline.limit}-${unix_time_mmss(api_limit_obj.recommend_timeline.reset_unix_time)}\r\n`;
            }else{
                //初期状態
            }
            if(api_limit_obj.search.remaining != null){
                search_limit_percentage = api_limit_obj.search.remaining / api_limit_obj.search.limit * 100;
                api_limit_dsc_obj.search = `検索:${api_limit_obj.search.remaining}/${api_limit_obj.search.limit}-${unix_time_mmss(api_limit_obj.search.reset_unix_time)}`;
            }else{
                //初期状態
            }
            api_linit_status_btn.textContent = `${Math.floor(Math.min(timeline_limit_percentage, recommend_timeline_limit_percentage, search_limit_percentage))}%`;
            api_linit_status_btn.title = `API使用状況(デフォルトセッション)\r\n${api_limit_dsc_obj.time_line}${api_limit_dsc_obj.recommend_timeline}${api_limit_dsc_obj.search}`;
        }
    }
})
if(true){
   window.addEventListener("load", function(){
    init();
    })

    // ダークモード検出
    const opd_color_scheme = window.matchMedia('(prefers-color-scheme: dark)');
    function opd_apply_theme() {
        const el = document.getElementById("opd_main_element");
        if (el) {
            el.setAttribute("opd-dsp-theme", opd_color_scheme.matches ? "dark" : "light");
        }
    }
    opd_color_scheme.addEventListener("change", opd_apply_theme);

    //chrome.runtime.sendMessage({message: "dnr_upd"});
    async function init(){
        let settings_local_strage_settings = JSON.parse(await opd_system.opd_get_data_store('opd_settings'));
        
        init_settings_load(settings_local_strage_settings);
        async function init_settings_load(value){
            const opd_sys_settings = JSON.parse(await opd_system.opd_get_data_store('opd_system_settings'));
            if(value?.opd_settings == null){
                last_load_profile = 0;
                settings_init();
            }else{
                if(value.opd_settings.last_load_profile == null){
                    if(await opd_system.opd_custom_dialog('プロファイルデータエラー', "プロファイルデータが壊れています。\r\n初期化するにはOKを押してください。\r\n初期化せずに続行する場合はキャンセルを押してください。")){
                    }else{
                        last_load_profile = 0;
                    }
                }else{
                    last_load_profile = value.opd_settings.last_load_profile;
                }
            }
            await opd_system.opd_get_data_store('opd_profile_store').then(function (store_value){
                profile_store = JSON.parse(store_value);
                //RUN
                let ext_update_flag = null;
                let ext_settings = null;
                if(value.opd_settings != null){
                    if(value != opd_system.opd_version()){
                        ext_update_flag = true;
                    }else{
                        ext_update_flag = false;
                    }
                    ext_update_flag = false;
                }
                if(value.opd_settings == null || ext_update_flag == true){
                    //settings_init();
                    //ext_settings = value;
                    if(profile_store[last_load_profile]?.profile == undefined){
                        let recovery_setting = value;
                        recovery_setting.opd_settings.last_load_profile = 0;
                        opd_system.opd_set_data_store('opd_settings', JSON.stringify(recovery_setting)).then(function(){
                            opd_system.opd_custom_dialog('破損データの自動修復', "破損した設定データの自動修復を行いました\r\n再読み込みします");
                            last_load_profile = 0;
                            window.reload();
                        });
                    }
                    ext_settings = {column_settings:profile_store[last_load_profile].profile};
                }else{
                    //ext_settings = value;
                    if(profile_store[last_load_profile]?.profile == undefined){
                        let recovery_setting = value;
                        recovery_setting.opd_settings.last_load_profile = 0;
                        opd_system.opd_set_data_store('opd_settings', JSON.stringify(recovery_setting)).then(function(){
                            opd_system.opd_custom_dialog('破損データの自動修復', "破損した設定データの自動修復を行いました\r\n再読み込みします");
                            last_load_profile = 0;
                            window.reload();
                        });
                    }
                    ext_settings = {column_settings:profile_store[last_load_profile].profile};
                }
                run(ext_settings, opd_sys_settings);
            });
        };
    }
}
async function run(settings, opd_system_settings){
    let profile_list_html;
    let profile_list_btn_html = "";
    //プロファイルリスト初期化
    for (let index = 0; index < profile_store.length; index++) {
        profile_list_btn_html += `<div class="dsp_btn_parent" title="プロファイルを切り替える" id="userProfile-${index}"><div class="dsp_btn_change_profile_btn">P${index}</div></div>`;//<div class="profile_list"><input type="button" id="userProfile-${index}" value="P${index}"></div>
    }
    profile_list_html = `<div class="profile_val_now" title="使用中のプロファイル">${last_load_profile}</div><div class="dsp_profile_list"><div id="profile_btn_list">${profile_list_btn_html}</div>`;
    //画像表示パネル
    opd_media_viewer = new OpdExtMediaViewer();
    //プロファイル切替で再実行されても多重登録しないようにする
    if(!opd_media_viewer_handler){
        opd_media_viewer_handler = function(media_info, selected_index){
            opd_media_viewer.Preview(media_info, selected_index);
        };
        opd_system.opd_open_media_viewer_dialog(opd_media_viewer_handler);
    }
    //CSSタグ追加
    document.querySelector("head").insertAdjacentHTML("afterbegin", `<style second_column_css></style>
    <style opd_default_css>
    html{
        overflow-y:hidden !important;
    }
    .main_bar_functions{
        display: flex;
        justify-content: center;
        flex-direction: column;
        align-items: center;
        margin-top: 0.5rem;
    }
    .main_bar_functions hr{
        width: 80%;
        margin: 0;
    }
    .opd_version_span{
        cursor: pointer;
    }
    .opd_debug_menu{
        display: none;
    }
    #opd_main_element{
        background: #e4e4e4 !important;
    }
    div[opd_column_type="dsp_column"]{
        overflow-x: scroll;
        scrollbar-width: none;
    }
    #main_bar_empty_column{
        background-color: white;
    }
    #api_limit_status{
        border-radius: 100px;
        width: 50px;
    }
    #api_limit_status:hover{
        background-color: #d5d5d5;
        cursor: help;
    }
    .opd_ui_logo_parent{
        overflow: hidden;
        display: flex;
        width: 50px;
        align-content: center;
        justify-content: center;
        align-items: center;
        flex-direction: column;
    }
    .opd_ui_logo{
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource("icon/logo_icon.svg")});
        height: 50px;
        width: 50px;
        cursor: pointer;
    }
    .profile_val_now{
        border-radius: 100px;
        width: 55px;
    }
    .profile_val_now:hover{
        background-color: #d5d5d5;
    }
    #main_rack_element{
        position: fixed;
        left:60px;
        height:100vh;
        max-width:calc(100vw - 60px);
        width:calc(100vw - 60px);
        overflow:scroll hidden;
    }
    #first_rack_element{
        /*overflow: hidden;*/
    }
    #second_rack_element{
        /*overflow: hidden;*/
    }
    .dsp_column_emptycolumn p{
        text-align: center;
    }
    .dsp_column_second_emptycolumn p{
        text-align: center;
    }
    .dsp_btn_parent{
        overflow: hidden;
        border-radius: 100px;
        display: flex;
        width: 50px;
        height: 50px;
        align-content: center;
        justify-content: center;
        align-items: center;
    }
    .dsp_btn_parent:hover{
        background: #d5d5d5;
        cursor: pointer;
    }
    .dsp_btn_add_post_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.add_post_column)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_add_tl_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.add_timeline_column)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_add_ntfc_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.add_notification_column)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_add_explr_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.add_explore_column)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_add_misskey_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.misskey)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_add_bsky_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.bluesky)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_second_rack_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.column_second_rack)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_profile_add_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.profile_save)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_sesssion_manager_add_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.session_manager)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_system_settings_add_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.system_settings)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_profile_delete_img{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
        background-size: cover;
        background-repeat: no-repeat;
        background-image: url(${opd_system.load_resource(ui_icon_define.profile_delete)});
        height: 69%;
        width: 69%;
    }
    .dsp_btn_change_profile_btn{
        display: flex;
        font-size: 1.2rem;
        justify-content: center;
        align-items: center;
        height: 69%;
        width: 69%;
    }
    .dsp_profile_list{
        max-height: 1000px;
        overflow-y: scroll;
        scrollbar-width: none;
    }
    .dsp_column_draggable_true{
        border-left: solid 3px #0000002e;
        border-right: solid 3px #0000002e;
        border-bottom: solid 3px #0000002e;
        /*overflow: hidden;*/
        background-color: white;
        border-radius: 6px 6px;
    }
    .dsp_column_draggable_true div[opd_column_type]{
        display: flex;
        flex-direction: column;
    }
    .dsp_column webview{
        border: 0;
    }
    .dsp_column_btn{
        width: 20px;
        min-width: 20px;
        border-radius: 2px;
        overflow: hidden;
        margin-right: 5px;
    }
    .dsp_column_btn:hover{
        background: #d5d5d5;
        cursor: pointer;
    }
    .column_bar{
        display: flex;
        flex-direction: row;
        width: 100%;
        min-height: 20px;
        overflow: hidden;
        border-top: solid #a0a0a073 1px !important;
        border-bottom: solid #a0a0a073 1px !important;
        border-radius: 4px 4px 0 0;
    }
    .dsp_column_title{
        width: auto;
        background-color: white;
        margin-right: 5px;
    }
    .dsp_column_move_icon_parent{
        max-height: 20px;
        display: flex;
        flex-direction: row;
        align-items: center;
    }
    .dsp_column_move_icon{
        display: block;
        filter: brightness(0) saturate(100%) invert(61%) sepia(13%) saturate(13%) hue-rotate(335deg) brightness(89%) contrast(79%);
        background-image: url(${opd_system.load_resource(ui_icon_define.column_move)});
        background-size: cover;
        width: 15px;
        height: 15px;   
    }
    .dsp_column_settings_btn{
        display: block;
        background-image: url(${opd_system.load_resource(ui_icon_define.column_settings)});
        background-size: cover;
        width: 20px;
        height: 20px;    
    }
    .dsp_column_settings_btn:hover{
        cursor: pointer;
    }
    .dsp_column_settings_btn input{
        display: none;
    }
    .dsp_column_empty_area {
    	width: 100%;
    }
    .dsp_column_change_session_btn{
        display: block;
        background-image: url(${opd_system.load_resource(ui_icon_define.change_session)});
        background-size: cover;
        width: 20px;
        height: 20px;    
    }
    .dsp_column_change_session_btn:hover{
        cursor: pointer;
    }
    .dsp_column_change_session_btn input{
        display: none;
    }
    .dsp_column_close_btn{
        display: block;
        background-image: url(${opd_system.load_resource(ui_icon_define.column_close)});
        background-size: 15px;
        background-repeat: no-repeat;
        background-position: center;
        width: 20px;
        height: 20px;    
    }
    .dsp_column_close_btn:hover{
        cursor: pointer;
    }
    .dsp_column_close_btn input{
        display: none;
    }
    .dsp_column_banner_btn{
        display: block;
        background-image: url(${opd_system.load_resource(ui_icon_define.banner_hide)});
        transform: rotate(180deg);
        background-size: cover;
        width: 20px;
        height: 20px;
    }
    input:checked + .dsp_column_banner_btn{
        transform: rotate(0deg);
    }
    .dsp_column_btn input{
        opacity: 0;
        position: absolute;
        z-index: 10;
        margin: 0;
        width: 20px;
        height: 20px;
        cursor: pointer;
    }
    .dsp_column_top_btn{
        display: block;
        background-image: url(${opd_system.load_resource(ui_icon_define.top_bar_hide)});
        transform: rotate(180deg);
        background-size: cover;
        width: 20px;
        height: 20px;
        cursor: pointer;  
    }
    input:checked + .dsp_column_top_btn{
        transform: rotate(0deg);
    }
    .dsp_column_top_btn input{
        opacity: 0;
        position: absolute;
        z-index: 10;
        margin: 0;
        width: 20px;
        height: 20px;
    }
    .dsp_column_close_btn_wrap{
        display: flex;
        justify-content: flex-end;
    }
    .dsp_column_close_btn input{
        display: none;
    }

    .dsp_column_pin_btn{
        display: block;
        background-image: url(${opd_system.load_resource(ui_icon_define.column_pin)});
        background-size: cover;
        width: 20px;
        height: 20px;    
    }
    input:checked + .dsp_column_pin_btn{
        background-image: url(${opd_system.load_resource(ui_icon_define.column_pinned)});
    }
    .dsp_column_pin_btn input{
        opacity: 0;
        position: absolute;
        z-index: 10;
        margin: 0;
        width: 20px;
        height: 20px;
    }

    .dsp_column_settings_panel{
        display: none;
        position: relative;
        width: inherit;
        height: auto;
        background: #efefefeb;
        border: 1px solid #a9a9a9eb;
        flex-direction: column;
    }
    .dsp_column_settings_panel h2{
        /*margin: 0 0 0.2rem;*/
        margin: 0;
    }
    .dsp_column_settings_panel_content{
        margin-left: 0.5rem;
    }
    .dsp_column_settings_panel_content h2{
        font-size: 1.2rem;
    }
    .opd_column_settings_input_text{
        width: 5rem;
        margin-right: 0.2rem;
    }
    .dsp_column_settings_list{
        background: white;
        border-radius: 5px;
        margin: 0 0.5rem 0.5rem 0;
        padding: 0.5rem;
    }
    .dsp_column_settings_content_div{
        margin-bottom: 0.1rem;
        display: flex;
        justify-content: space-between;
    }
    .dsp_column_settings_panel_close_btn_wrap{
        display: flex;
        flex-direction: row;
        justify-content: center;
        margin: 0 0.5rem 0.5rem 0;
    }
    .opd_ui_icon_color{
        filter: brightness(0) saturate(100%) invert(11%) sepia(16%) saturate(13%) hue-rotate(322deg) brightness(107%) contrast(80%);
    }
    /*#main_rack_element section:first-child{
        margin-left:110px
    }*/

    /* ライトモード */
    #opd_main_element[opd-dsp-theme="light"] {
        color-scheme: light;
    }

    /*ダークモード検出時*/
    #opd_main_element[opd-dsp-theme="dark"] {
        color-scheme: dark;

        & #main_rack_element {
            background-color: black !important;
            scrollbar-color: auto;
        }

        & .dsp_column_draggable_false,
        & #first_rack_element,
        & #second_rack_element,
        & #main_bar_empty_column {
            background-color: black !important;
            color: white;
        }

        & .dsp_column_draggable_true,
        & .dsp_column_title {
            background-color: #2e2e2e !important;
        }

        & .dsp_btn_add_post_img,
        & .dsp_btn_add_tl_img,
        & .dsp_btn_add_ntfc_img,
        & .dsp_btn_add_explr_img,
        & .dsp_btn_add_misskey_img,
        & .dsp_btn_add_bsky_img,
        & .dsp_btn_second_rack_img,
        & .dsp_btn_profile_add_img,
        & .dsp_btn_sesssion_manager_add_img,
        & .dsp_btn_system_settings_add_img,
        & .dsp_btn_profile_delete_img,
        & .dsp_column_move_icon,
        & .opd_ui_icon_color {
            filter: brightness(0) saturate(100%) invert(48%) sepia(0%) saturate(93%) hue-rotate(266deg) brightness(93%) contrast(86%);
        }

        & #api_limit_status:hover,
        & .dsp_btn_parent:hover,
        & .dsp_column_btn:hover,
        & .profile_val_now:hover {
            background: #555555;
        }

        & .dsp_column_settings_panel {
            background: #2e2e2e;
            border: 1px solid #5d5d5d;
        }

        & .dsp_column_settings_list {
            background: #474747;
        }
        
        & .dsp_column_title {
            background-color: transparent !important;
        }

        /* 焼付き軽減 */
        & div[opd_column_type="dsp_column"] {
            filter: brightness(0.7);
            transition: filter 0.3s;
            &:hover {
                filter: brightness(1);
            }
        }

        & .column_bar {
            filter: brightness(0.85);
            transition: filter 0.3s;
            &:hover {
                filter: brightness(1);
            }
        }

        & #main_bar_empty_column, div[opd_column_type="empty_column"], div[opd_column_type="second_empty_column"] {
            filter: brightness(0.7);
        }
    }
    /* メディアビューワー */
    #opd_media_viewer::backdrop {
        background: rgba(0, 0, 0, 0.6);
    }
    #opd_media_viewer:focus {
        outline: none;
    }
    .opd_media_viewer_func_btn{
        border: 0;
        background: #00000000;
        cursor: pointer;
        outline: none;
    }
    .opd_media_viewer_func_btn.media_switch_btn{
        border: 2px solid rgba(128, 128, 128, 0.4);
    background: rgba(128, 128, 128, 0.3);
        width: 60px;
        height: 60px;
        margin: 10px;
        border-radius: 100px;
        display: flex;
        justify-content: center;
        align-items: center;
    }
    .opd_media_viewer_func_btn_circle button{
        border: 2px solid rgba(128, 128, 128, 0.4);
    background: rgba(128, 128, 128, 0.3);
        cursor: pointer;
        outline: none;
        border-radius: 100px;
    }
    button[disabled].opd_media_viewer_func_btn{
        visibility: hidden;
    }
    .opd_media_viewer_func_btn_icon_color{
        filter: brightness(0) saturate(100%) invert(96%) sepia(6%) saturate(0%) hue-rotate(285deg) brightness(115%) contrast(100%);
    }
    .media_viewer_icon_close,
    .media_viewer_icon_forward,
    .media_viewer_icon_next,
    .media_viewer_icon_download {
        display: block;
        background-size: 20px;
        background-repeat: no-repeat;
        background-position: center;
        width: 30px;
        height: 30px;
        padding: 5px;
    }

    /* メディア読み込み中アニメーション */
    .opd_media_viewer_loading {
        flex-shrink: 0;
        width: 48px;
        height: 48px;
        margin: 0 80px;
        border: 4px solid rgba(255, 255, 255, 0.3);
        border-top-color: #fff;
        border-radius: 50%;
        animation: opd_media_viewer_spin 0.8s linear infinite;
    }
    .opd_media_viewer_loading[hidden] {
        display: none;
    }
    /* 読み込み中はメディアを隠してスピナーだけ表示する */
    .opd_media_viewer_loading:not([hidden]) ~ [data-media] {
        display: none;
    }
    @keyframes opd_media_viewer_spin {
        to { transform: rotate(360deg); }
    }

    .opd_media_viewer_func_btn_circle button,
    .opd_media_viewer_func_btn.media_switch_btn {
        border: 2px solid rgba(128, 128, 128, 0.4);
        background: rgba(128, 128, 128, 0.5);
        cursor: pointer;
        outline: none;
        border-radius: 100px;
        width: 50px;
        height: 50px;
        display: flex;
        justify-content: center;
        align-items: center;
    }
    .opd_media_viewer_func_btn:hover{
        background: rgba(128, 128, 128, 0.6);
    }
    .opd_media_viewer_func_btn_circle button:hover{
        background: rgba(128, 128, 128, 0.6);
    }
    .media_viewer_icon_close {
        background-image: url(${opd_system.load_resource(ui_icon_define.column_close)});
    }
    .media_viewer_icon_forward {
        background-image: url(${opd_system.load_resource(ui_icon_define.forward)});
    }
    .media_viewer_icon_next {
        background-image: url(${opd_system.load_resource(ui_icon_define.next)});
    }
    .media_viewer_icon_download {
        background-image: url(${opd_system.load_resource(ui_icon_define.download)});
    }
    </style>
    <style opd_electron_style>
    .electron_opd_msgbox_bg{
        display: flex;
        position: absolute;
        z-index: 99999;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: #0000006e;
        flex-direction: column;
        align-items: center;
    }
    .electron_opd_msgbox_wrap{
        display: flex;
        margin: 1vh 0 0 0;
        width: 30rem;
        height: 15rem;
        background: white;
        border-radius: 10px;
        flex-direction: column;
        align-items: center;
        overflow: hidden;
    }
    .electron_opd_msgbox_content{
        margin-top: 1.5rem;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
    }
    .electron_opd_msgbox_confirm_btn{
        width: 40%;
        display: flex;
        margin-top: 2rem;
        justify-content: space-around;
    }
    </style>
    <style opd_electron_style>
    .electron_opd_select_as_bg{
        display: flex;
        position: absolute;
        z-index: 99999;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: #0000006e;
        flex-direction: column;
        align-items: center;
    }
    .electron_opd_select_as_wrap{
        display: flex;
        margin: 1vh 0 0 0;
        width: 30rem;
        max-height: 25rem;
        background: white;
        border-radius: 10px;
        flex-direction: column;
        align-items: center;
        overflow: hidden;
    }
    .electron_opd_select_as_content{
        margin-top: 1.5rem;
        width: 100%;
        height: 100%;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        align-items: center;
    }
    .electron_opd_select_as_confirm_btn{
        width: 40%;
        display: flex;
        margin: 1rem;
        justify-content: space-around;
    }
    .electron_opd_select_as_bg table{
        border-collapse: collapse;
        border: 2px solid rgb(113, 113, 113);
    }
    .electron_opd_select_as_bg th,td {
        border: 1.5px solid rgb(135, 135, 135);
        padding: 0px 10px;
    }
    .electron_opd_select_as_bg .session_content{
        cursor: pointer;
    }
    .electron_opd_select_as_bg .session_content:hover{
        background: rgb(219 219 219);
    }
    @media (prefers-color-scheme: dark) {
        .electron_opd_msgbox_wrap{
            background: #474747;
            color: white;
        }
    }
    </style>
    <style opd_electron_style>
    div[opd_column_type][opd_column_mini] .dsp_column_now_session{
        display: none;
    }
    div[opd_column_type] .dsp_column_now_session{
        max-width: 100px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    @media (prefers-color-scheme: dark) {
        .electron_opd_select_as_wrap{
            background: #474747;
            color: white;
        }
        .electron_opd_select_as_bg .session_content:hover{
            background: #2e2e2e;
        }
        .dsp_column_title, .dsp_column_settings_panel{
            color: white;
        }
        .main_bar_functions{
            color: white;
        }
        :root {
            color-scheme: dark;
        }
    }
    </style>
    `);
    //カラム要素作成-挿入
    let default_element_bar = `<span class="dsp_column_btn"><label class="dsp_column_settings_btn opd_ui_icon_color" title="カラム設定"><input class="opd_settings_btn" type="button" value="S"></label></span><span class="dsp_column_btn"><label class="dsp_column_change_session_btn opd_ui_icon_color" title="セッション切替"><input class="opd_change_session_btn" type="button"></label></span><span class="dsp_column_btn"><input class="opd_banner" type="checkbox" title="バナー表示切り替え" %column_banner_ch%><label class="dsp_column_banner_btn opd_ui_icon_color"></label></span><span class="dsp_column_btn"><input class="opd_top_bar" type="checkbox" title="トップ表示切り替え" %column_top_bar_ch%><label class="dsp_column_top_btn opd_ui_icon_color"></label></span>`;
    let othersns_default_element_bar = `<span class="dsp_column_btn"><label class="dsp_column_settings_btn opd_ui_icon_color" title="カラム設定"><input class="opd_settings_btn" type="button" value="S"></label></span><span class="dsp_column_btn"><label class="dsp_column_change_session_btn opd_ui_icon_color" title="セッション切替"><input class="opd_change_session_btn" type="button"></label></span>`;
    let column_settings_panel = `<div class="dsp_column_settings_panel"><div class="dsp_column_settings_panel_content"><h2>設定</h2><div class="dsp_column_settings_list"><div class="dsp_column_settings_content_div">表示モード<span><select class="opd_tw_view_mode" column_tw_view_mode_val="%column_tw_view_mode%"><option value="0">すべて</option><option value="1">テキストのみ (引用なし)</option><option value="2">画像・動画付のみ (引用なし)</option><option value="3">テキストのみ (引用あり)</option><option value="4">画像・動画付のみ (引用あり)</option></select></span></div><div class="dsp_column_settings_content_div">RT非表示<span><input class="opd_hide_rt_tweet" type="checkbox" %column_hide_rt_tweet%></span></div><div class="dsp_column_settings_content_div">カラム幅<span><select class="opd_column_size_preset"><option value="0">小</option><option value="1">中</option><option value="2">大</option><option value="3">カスタム</option></select></span></div><div class="dsp_column_settings_content_div">カラム幅カスタム<span><input type="button" class="column_width_btn" value="カスタム設定" style="vertical-align: text-top;font-size: 0.8rem;"/></span></div><div class="dsp_column_settings_content_div">自動更新<span><input class="opd_a_reload_bar" type="checkbox" %column_auto_reload_ch%></span></div><div class="dsp_column_settings_content_div">自動更新間隔<span><input class="opd_column_settings_input_text opd_a_reload_time_setting" type="number" value="%column_auto_reload_time%">秒</span></div></div><div class="dsp_column_settings_panel_close_btn_wrap"><input type="button" class="dsp_column_settings_panel_close_btn" value="設定を閉じる" style="vertical-align: text-top;font-size: 0.8rem;"/></div></div></div>` ;
    let column_settings_panel_no_auto = `<div class="dsp_column_settings_panel"><div class="dsp_column_settings_panel_content"><h2>設定</h2><div class="dsp_column_settings_list"><div class="dsp_column_settings_content_div">表示モード<span><select class="opd_tw_view_mode" column_tw_view_mode_val="%column_tw_view_mode%"><option value="0">すべて</option><option value="1">テキストのみ (引用なし)</option><option value="2">画像・動画付のみ (引用なし)</option><option value="3">テキストのみ (引用あり)</option><option value="4">画像・動画付のみ (引用あり)</option></select></span></div><div class="dsp_column_settings_content_div">RT非表示<span><input class="opd_hide_rt_tweet" type="checkbox" %column_hide_rt_tweet%></span></div><div class="dsp_column_settings_content_div">カラム幅<span><select class="opd_column_size_preset"><option value="0">小</option><option value="1">中</option><option value="2">大</option><option value="3">カスタム</option></select></span></div><div class="dsp_column_settings_content_div">カラム幅カスタム<span><input type="button" class="column_width_btn" value="カスタム設定" style="vertical-align: text-top;font-size: 0.8rem;"/></span></div></div><div class="dsp_column_settings_panel_close_btn_wrap"><input type="button" class="dsp_column_settings_panel_close_btn" value="設定を閉じる" style="vertical-align: text-top;font-size: 0.8rem;"/></div></div></div>` ;
    let column_settings_panel_othersns = `<div class="dsp_column_settings_panel"><div class="dsp_column_settings_panel_content"><h2>設定</h2><div class="dsp_column_settings_list"><div class="dsp_column_settings_content_div">カラム幅<span><select class="opd_column_size_preset"><option value="0">小</option><option value="1">中</option><option value="2">大</option><option value="3">カスタム</option></select></span></div><div class="dsp_column_settings_content_div">カラム幅カスタム<span><input type="button" class="column_width_btn" value="カスタム設定" style="vertical-align: text-top;font-size: 0.8rem;"/></span></div></div><div class="dsp_column_settings_panel_close_btn_wrap"><input type="button" class="dsp_column_settings_panel_close_btn" value="設定を閉じる" style="vertical-align: text-top;font-size: 0.8rem;"/></div></div></div>` ;
    let default_element = {
        empty_column:{html:`<section draggable="false" id="column_%column_num%" class="dsp_column_draggable_false dsp_column dsp_column_emptycolumn"><div opd_column_type="empty_column" opd_column_width="%column_width_num%" style="height: 100%;min-width: 30rem;display: flex;align-items: center;justify-content: center;"><div><img src="${opd_system.load_resource(ui_icon_define.column_add_1)}" style="filter: brightness(0) saturate(100%) invert(61%) sepia(13%) saturate(13%) hue-rotate(335deg) brightness(89%) contrast(79%);"><p>ツールバーからカラムを追加</p></div></div></section>`},
        post:{html:`<section draggable="true" id="column_%column_num%" class="dsp_column_draggable_true dsp_column"><div opd_column_type="post" opd_account_session="%column_account_session_name_setting%" opd_provider="twitter" opd_column_width="%column_width_num%" style="height: 100%;width: %column_width_num%rem;min-width: 1rem;"><div class="column_bar" style="height: 20px;"><span class="dsp_column_title"><div class="dsp_column_move_icon_parent"><span class="dsp_column_move_icon"></span><span>Post</span><span class="dsp_column_now_session">%column_account_session_name_dsp%</span></div></span>${othersns_default_element_bar}<div class="dsp_column_empty_area opd_column_scroll_to_top"></div><div class="dsp_column_close_btn_wrap"><span class="dsp_column_btn"><label class="dsp_column_close_btn opd_ui_icon_color" title="カラムを閉じる"><input type="button" class="column_close_btn" value="X"/></label></span></div></div>${column_settings_panel_othersns}<webview allowpopups plugins preload="${opd_system.load_webview_preload_script()}" partition="%column_account_session_name%" webpreferences="spellcheck=false" auto_reload_mouse_hover="false" allow="fullscreen" src="https://x.com/compose/post" type="text/html" style="width: 100%;height: 100%;" opd_webview_width_only opd_init_webview></webview></div></section>`},
        second_empty_column:{html:`<section draggable="false" id="column_%column_num%" class="dsp_column_draggable_false dsp_column dsp_column_second_emptycolumn"><div opd_column_type="second_empty_column" opd_column_width="%column_width_num%" style="height:100%;min-width: 30rem;overflow: hidden;display: flex;align-items: center;justify-content: center;"><div><img src="${opd_system.load_resource(ui_icon_define.column_add_2)}" style="filter: brightness(0) saturate(100%) invert(61%) sepia(13%) saturate(13%) hue-rotate(335deg) brightness(89%) contrast(79%);"><p>1段目のカラムが配置できます</p></div></div></section>`},
        home:{html:`<section draggable="true" id="column_%column_num%" class="dsp_column_draggable_true dsp_column"><div opd_column_type="home" opd_account_session="%column_account_session_name_setting%" opd_provider="twitter" opd_column_width="%column_width_num%" style="height: 100%;width: %column_width_num%rem;min-width: 1rem;"><div class="column_bar" style="height: 20px;"><span class="dsp_column_title"><div class="dsp_column_move_icon_parent"><span class="dsp_column_move_icon"></span><span>Timeline</span><span class="dsp_column_now_session">%column_account_session_name_dsp%</span></div></span>${default_element_bar}<div class="dsp_column_empty_area opd_column_scroll_to_top"></div><div class="dsp_column_close_btn_wrap"><span class="dsp_column_btn"><label class="dsp_column_close_btn opd_ui_icon_color" title="カラムを閉じる"><input type="button" class="column_close_btn" value="X"/></label></span></div></div>${column_settings_panel}<webview allowpopups plugins preload="${opd_system.load_webview_preload_script()}" partition="%column_account_session_name%" webpreferences="spellcheck=false" auto_reload_mouse_hover="false" allow="fullscreen" src="https://x.com/home" type="text/html" style="width: 100%;height: 100%;" opd_init_webview></webview></div></section>`},
        notification:{html:`<section draggable="true" id="column_%column_num%" class="dsp_column_draggable_true dsp_column"><div opd_column_type="notification" opd_account_session="%column_account_session_name_setting%" opd_provider="twitter" opd_column_width="%column_width_num%" style="height: 100%;width: %column_width_num%rem;min-width: 1rem;"><div class="column_bar" style="height: 20px;"><span class="dsp_column_title"><div class="dsp_column_move_icon_parent"><span class="dsp_column_move_icon"></span><span>Notifications</span><span class="dsp_column_now_session">%column_account_session_name_dsp%</span></div></span>${default_element_bar}<div class="dsp_column_empty_area opd_column_scroll_to_top"></div><div class="dsp_column_close_btn_wrap"><span class="dsp_column_btn"><label class="dsp_column_close_btn opd_ui_icon_color" title="カラムを閉じる"><input type="button" class="column_close_btn" value="X"/></label></span></div></div>${column_settings_panel_no_auto}<webview allowpopups plugins preload="${opd_system.load_webview_preload_script()}" partition="%column_account_session_name%" webpreferences="spellcheck=false" allow="fullscreen" src="https://x.com/notifications" type="text/html" style="width: 100%;height: 100%;" opd_init_webview></webview></div></section>`},
        explore:{html:`<section draggable="true" id="column_%column_num%" class="dsp_column_draggable_true dsp_column"><div opd_column_type="explore" opd_account_session="%column_account_session_name_setting%" opd_provider="twitter" opd_column_width="%column_width_num%" opd_explore_path="%column_save_path%" opd_explore_title="%column_save_title%" opd_pinned_path="%column_pinned_save_path%" style="height: 100%;width: %column_width_num%rem;min-width: 1rem;"><div class="column_bar" style="height: 20px;"><span class="dsp_column_title"><div class="dsp_column_move_icon_parent"><span class="dsp_column_move_icon"></span><span>Explore</span><span class="dsp_column_now_session">%column_account_session_name_dsp%</span></div></span>${default_element_bar}<span class="dsp_column_btn"><input class="opd_pinned_btn" type="checkbox" title="ピン止め切り替え" %column_pinned_ch%><label class="dsp_column_pin_btn opd_ui_icon_color"></label></span><div class="dsp_column_empty_area opd_column_scroll_to_top"></div><div class="dsp_column_close_btn_wrap"><span class="dsp_column_btn"><label class="dsp_column_close_btn opd_ui_icon_color" title="カラムを閉じる"><input type="button" class="column_close_btn" value="X"/></label></span></div></div>${column_settings_panel}<webview allowpopups plugins preload="${opd_system.load_webview_preload_script()}" partition="%column_account_session_name%" webpreferences="spellcheck=false" auto_reload_mouse_hover="false" allow="fullscreen" src="https://x.com%column_save_path%" type="text/html" style="width: 100%;height: 100%;" opd_init_webview></webview></div></section>`},
        misskey:{html:`<section draggable="true" id="column_%column_num%" class="dsp_column_draggable_true dsp_column"><div opd_column_type="misskey" opd_account_session="%column_account_session_name_setting%" opd_provider="misskey" opd_column_width="%column_width_num%"  style="height: 100%;width: %column_width_num%rem;min-width: 1rem;"><div class="column_bar" style="height: 20px;"><span class="dsp_column_title"><div class="dsp_column_move_icon_parent"><span class="dsp_column_move_icon"></span><span>Misskey.io[Beta]</span><span class="dsp_column_now_session">%column_account_session_name_dsp%</span></div></span>${othersns_default_element_bar}<div class="dsp_column_empty_area opd_column_scroll_to_top"></div><div class="dsp_column_close_btn_wrap"><span class="dsp_column_btn"><label class="dsp_column_close_btn opd_ui_icon_color" title="カラムを閉じる"><input type="button" class="column_close_btn" value="X"/></label></span></div></div>${column_settings_panel_othersns}<webview plugins preload="${opd_system.load_webview_preload_script()}" partition="%column_account_session_name%" webpreferences="spellcheck=false" allow="fullscreen" src="https://misskey.io" type="text/html" style="width: 100%;height: 100%;" opd_webview_width_only opd_init_webview></webview></div></section>`},
        bsky:{html:`<section draggable="true" id="column_%column_num%" class="dsp_column_draggable_true dsp_column"><div opd_column_type="bsky" opd_account_session="%column_account_session_name_setting%" opd_provider="bluesky" opd_column_width="%column_width_num%"  style="height: 100%;width: %column_width_num%rem;min-width: 1rem;"><div class="column_bar" style="height: 20px;"><span class="dsp_column_title"><div class="dsp_column_move_icon_parent"><span class="dsp_column_move_icon"></span><span>Bluesky[Beta]</span><span class="dsp_column_now_session">%column_account_session_name_dsp%</span></div></span>${othersns_default_element_bar}<div class="dsp_column_empty_area opd_column_scroll_to_top"></div><div class="dsp_column_close_btn_wrap"><span class="dsp_column_btn"><label class="dsp_column_close_btn opd_ui_icon_color" title="カラムを閉じる"><input type="button" class="column_close_btn" value="X"/></label></span></div></div>${column_settings_panel_othersns}<webview plugins preload="${opd_system.load_webview_preload_script()}" partition="%column_account_session_name%" webpreferences="spellcheck=false" allow="fullscreen" src="https://bsky.app" type="text/html" style="width: 100%;height: 100%;" opd_webview_width_only opd_init_webview></webview></div></section>`}
    };
    let ins_html = document.createElement("div");
    ins_html.id = "opd_main_element";
    ins_html.style = "position: fixed;z-index: 9999;top:0;left:0;width: 100%;height: 100%;background: white;display: flex;flex-direction: row;overflow: hidden;";
    let side_bar = `<section class="dsp_column dsp_sidebar" style="position:fixed;z-index:999;height:98%;"><div draggable="false" class="dsp_column_draggable_false" opd_column_type="dsp_column" opd_column_width="%column_width_num%" style="height:100%;min-width: 60px;max-width: 60px;text-align: center;background-color: white;"><div class="main_bar_functions"><div class="opd_ui_logo_parent" title="Open-Deck\r\nPrototype\r\nv${opd_system.opd_version()}"><div class="opd_ui_logo"></div><span class="opd_version_span">${opd_system.opd_version()}</span></div><hr><p class="opd_debug_menu">Debug<br><input type="button" id="init_settings" value="初期化" /><br><input type="button" id="profile_load_save" value="プロファイルローダー" /><br><input type="button" id="dnr_reload" value="dNR_Reload" /><br><input type="button" id="ext_reload" value="拡張機能再読み込み" /><br><div id="api_limit_status">API</div><hr><div class="dsp_btn_parent" id="add_post" title="ポストカラム追加"><div class="dsp_btn_add_post_img"></div></div><hr><div class="dsp_btn_parent" id="add_timeline" title="タイムラインカラム追加"><div class="dsp_btn_add_tl_img"></div></div><div class="dsp_btn_parent" id="add_notify" title="通知カラム追加"><div class="dsp_btn_add_ntfc_img"></div></div><div class="dsp_btn_parent" id="add_explore" title="Explore(ユニバーサル)カラム追加"><div class="dsp_btn_add_explr_img"></div></div><hr><div class="dsp_btn_parent" id="add_misskey" title="Misskeyカラム(Beta)追加"><div class="dsp_btn_add_misskey_img"></div></div><div class="dsp_btn_parent" id="add_bsky" title="BlueSkyカラム(Beta)追加"><div class="dsp_btn_add_bsky_img"></div></div><hr><div class="dsp_btn_parent" title="カラム段切り替え" id="second_rack"><div class="dsp_btn_second_rack_img"></div></div><hr><div class="dsp_btn_parent" title="システム設定" id="open_system_settings"><div class="dsp_btn_system_settings_add_img"></div></div><div class="dsp_btn_parent" title="アカウントセッションマネージャー" id="open_session_manager"><div class="dsp_btn_sesssion_manager_add_img"></div></div><div class="dsp_btn_parent" title="プロファイル保存" id="profile_save"><div class="dsp_btn_profile_add_img"></div></div><div class="dsp_btn_parent" title="プロファイル削除" id="profile_delete"><div class="dsp_btn_profile_delete_img"></div></div>${profile_list_html}</p></div></div></section><section draggable="false" class="dsp_column_draggable_false dsp_column dsp_sidebar"><div opd_column_type="main_bar_empty_column" id="main_bar_empty_column" style="height:100%;min-width: 60px;max-width: 60px;"></div></section>`;
    let main_column_html = ``;
    let second_column_html = ``;
    //設定2段
    let first_column_end = false;
    let second_column_end = false;
    let second_rack_mode = false;
    //カラム横幅
    let column_width_init = "30";
    //スクロール検出用
    let scroll_block = true;
    //
    for (let index = 0; index < settings.column_settings.length; index++) {
        for (let default_index = 0; default_index < Object.keys(default_element).length; default_index++) {
            if(settings.column_settings[index].type == Object.keys(default_element)[default_index]){
                let banner_checked = "";
                let init_top_visible_checked = "";
                let init_pinned_checked = "";
                let init_pinned_path = "";
                let init_auto_reload_checked = "";
                let init_account_sesion = "";
                let init_account_sesion_name = "";
                let init_account_sesion_dsp = "";
                let init_hide_rt_checked = "";
                let init_column_save_path = settings.column_settings[index].column_save_path;
                let init_column_save_title = settings.column_settings[index].column_save_title;
                let tw_view_type = settings.column_settings[index].tw_view_mode;
                let auto_reload_time = settings.column_settings[index].auto_reload_time / 1000;
                //バナー表示
                if(settings.column_settings[index].banner == true){
                    banner_checked = "checked";
                }
                //アカウントセッション
                if(settings.column_settings[index].account_session_name != null && settings.column_settings[index].account_session_name != "default"){
                    const session_store = await opd_system.opd_get_session_store();
                    session_store[settings.column_settings[index].sns_provider].forEach((session)=>{
                        if(session.session_name == settings.column_settings[index].account_session_name){
                            init_account_sesion_name = session.session_name;
                            init_account_sesion_dsp = `@${session.session_name}`;
                            init_account_sesion = `persist:${session.system_session_id}`;
                            return;
                        }
                    })
                }
                //トップ検索など
                if(settings.column_settings[index].top_visible == true){
                    init_top_visible_checked = "checked";
                }
                //RT非表示
                if(settings.column_settings[index].hide_rt_tweet == true){
                    init_hide_rt_checked = "checked";
                }
                //カラム横幅
                if(settings.column_settings[index].column_width != null){
                    column_width_init = settings.column_settings[index].column_width;
                }
                //Exproleピン止め
                if(settings.column_settings[index].type == "explore"){
                    if(settings.column_settings[index].column_pinned_path != ""){
                        init_pinned_checked = "checked";
                        init_pinned_path = settings.column_settings[index].column_pinned_path;
                        init_column_save_path = settings.column_settings[index].column_pinned_path;
                        //%column_pinned_ch%
                    }else{
                        init_column_save_path = settings.column_settings[index].column_save_path;
                    }
                }
                //自動更新
                if(settings.column_settings[index].type == "explore" || settings.column_settings[index].type == "home"){
                    if(settings.column_settings[index].auto_reload){
                        init_auto_reload_checked = "checked";
                        //%column_pinned_ch%
                    }
                }
                //一段目終了検出にもかかわらず設定が存在していた場合2段目の変数に保存
                if(first_column_end == true){
                    second_column_html += default_element[Object.keys(default_element)[default_index]]["html"].replaceAll("%column_save_path%", init_column_save_path).replaceAll("%column_num%", create_random_id()).replace("%column_banner_ch%", banner_checked).replace("%column_top_bar_ch%", init_top_visible_checked).replace("%column_tw_view_mode%", tw_view_type).replace("%column_hide_rt_tweet%", init_hide_rt_checked).replace("%column_pinned_ch%", init_pinned_checked).replaceAll("%column_pinned_save_path%", init_pinned_path).replaceAll("%column_save_title%", init_column_save_title).replaceAll("%column_width_num%", column_width_init).replaceAll("%column_auto_reload_ch%", init_auto_reload_checked).replaceAll("%column_auto_reload_time%", auto_reload_time).replaceAll("%column_account_session_name_setting%", init_account_sesion_name).replaceAll("%column_account_session_name%", init_account_sesion).replaceAll("%column_account_session_name_dsp%", init_account_sesion_dsp);
                }else{
                    main_column_html += default_element[Object.keys(default_element)[default_index]]["html"].replaceAll("%column_save_path%", init_column_save_path).replaceAll("%column_num%", create_random_id()).replace("%column_banner_ch%", banner_checked).replace("%column_top_bar_ch%", init_top_visible_checked).replace("%column_tw_view_mode%", tw_view_type).replace("%column_hide_rt_tweet%", init_hide_rt_checked).replace("%column_pinned_ch%", init_pinned_checked).replaceAll("%column_pinned_save_path%", init_pinned_path).replaceAll("%column_save_title%", init_column_save_title).replaceAll("%column_width_num%", column_width_init).replaceAll("%column_auto_reload_ch%", init_auto_reload_checked).replaceAll("%column_auto_reload_time%", auto_reload_time).replaceAll("%column_account_session_name_setting%", init_account_sesion_name).replaceAll("%column_account_session_name%", init_account_sesion).replaceAll("%column_account_session_name_dsp%", init_account_sesion_dsp);
                }
                //一段目読込終了検出
                if(first_column_end == false && settings.column_settings[index].type == "empty_column"){
                    first_column_end = true;
                }
                //二段目読込終了検出
                if(second_column_end == false && settings.column_settings[index].type == "second_empty_column"){
                    second_column_end = true;
                }
            }
        }
    }
    //細いスクロールバー適用
    if(opd_system_settings.scrollbar_thin_mode){
        document.querySelector("head").insertAdjacentHTML("afterbegin", `<style>#main_rack_element{scrollbar-width: thin;}</style>`);
    }
    //初期挿入HTML作成
    ins_html.innerHTML = `${side_bar}<div id="main_rack_element" style=""><div id="first_rack_element" style="height: 100%;display:flex;flex-direction:row;">${main_column_html}</div><div id="second_rack_element" style="display:flex;flex-direction:row;">${second_column_html}</div></div>`;
    //HTML挿入
    document.body.insertAdjacentElement("afterbegin", ins_html);

    //カラーモード適用
    opd_apply_theme();

    //APIリミット表示用
    document.querySelector("#api_limit_status").addEventListener("click", function(){
        if(api_limit_obj != null){
            opd_system.opd_custom_dialog('APIリミット', `現在のAPIリミット状況(デフォルトセッション)\r\n回数(使用回数/総使用可能数)-完全回復時間\r\n${api_limit_dsc_obj.time_line}${api_limit_dsc_obj.recommend_timeline}${api_limit_dsc_obj.search}`);
        }
    });
    //Open-Deckについて表示
    document.querySelector(".opd_ui_logo").addEventListener("click", function(){
        opd_system.open_about_opd_window();
    });
    //デバッグメニュー表示
    let debug_menu_click_counter = 0;
    document.querySelector(".opd_version_span").addEventListener("click", function(){
        if(debug_menu_click_counter >= 7){
            opd_system.opd_custom_dialog('デバッグ', "デバッグメニューが利用できます!");
            document.querySelector(".opd_debug_menu").style.display = "block";
        }else{
            debug_menu_click_counter += 1;
        }
    });
    //2段目が存在する場合の処理
    if(first_column_end == true && second_column_end == true){
        second_rack_mode = true;
        document.querySelector("#first_rack_element").style.height = "50%";
        document.querySelector("#second_rack_element").style.height = "50%";
        /*for (let index = 0; index < document.querySelectorAll('.dsp_column[draggable="true"]').length; index++) {
            document.querySelectorAll('.dsp_column[draggable="true"]')[index].style.height = "calc(100% - 25px)";
        }*/

        //document.querySelector("style[second_column_css]").textContent = `#second_rack_element .dsp_column[draggable="true"]{height:calc(100% - 25px)}`;

        document.querySelector("#second_rack").value = "Single Rack";
        document.querySelector(".dsp_btn_second_rack_img").style.backgroundImage = `url(${opd_system.load_resource(ui_icon_define.column_single_rack)})`;
    }
    //
    create_profile_list_btn();
    column_dd("init", document.querySelectorAll('section.dsp_column:not(section.dsp_sidebar)'));
    column_close();
    append_object_css();
    //プロファイルリスト切替イベント作成関数
    async function create_profile_list_btn(){
        //プロファイルリスト切替イベント初期化
        for (let index = 0; index < profile_store.length; index++) {
            document.querySelector(`#userProfile-${index}`).addEventListener("click",async function(){
                const preload_array = profile_store[index].profile;
                let preload_desc_array = new Array(); 
                let preload_desc_count = 0;
                for (let preload_index = 0; preload_index < preload_array.length; preload_index++) {
                    switch (preload_array[preload_index].type) {
                        case "dsp_column":
                            preload_desc_count = 0;
                            break;
                        case "main_bar_empty_column":
                            preload_desc_count = 0;
                            break;
                        case "empty_column":
                            preload_desc_array.push("<!-1段目終了-!>");
                            preload_desc_count = 0;
                            break;
                        case "second_empty_column":
                            preload_desc_array.push("<!-2段目終了-!>");
                            preload_desc_count = 0;
                            break;
                        case "post":
                            preload_desc_array.push(`${preload_desc_count}-ポストカラム`);
                            break;
                        case "home":
                            preload_desc_array.push(`${preload_desc_count}-タイムラインカラム`);
                            break;
                        case "notification":
                            preload_desc_array.push(`${preload_desc_count}-通知カラム`);
                            break;
                        case "explore":
                            preload_desc_array.push(`${preload_desc_count}-[${preload_array[preload_index].column_save_title}]-ユニバーサル(Explore)カラム`);
                            break;
                        case "misskey":
                            preload_desc_array.push(`Misskeyカラム`);
                            break;
                        case "bsky":
                            preload_desc_array.push(`Blueskyカラム`);
                            break;
                        default:
                            preload_desc_count = 0;
                            break;
                    }
                    preload_desc_count += 1;
                }
                if(await opd_system.opd_custom_dialog('プロファイル読み込み', `プロファイル「${index}」を読み込みますか?\r\nカラム構成\r\n${preload_desc_array.join("\r\n")}`)){                    
                    document.querySelector("#opd_main_element").remove();
                    last_load_profile = index;
                    opd_system.opd_get_data_store('opd_settings').then(function(value){
                        let load_setting = JSON.parse(value);
                        load_setting.opd_settings.last_load_profile = index;
                        opd_system.opd_set_data_store('opd_settings', JSON.stringify(load_setting)).then(function () {
                        });
                    });
                    const column_settings = {column_settings:profile_store[index].profile};
                    run(column_settings, opd_system_settings);
                }
            })
        }
    }
    //CSS適用(追加/変更の時に呼び出し)
    function append_object_css(mode, session_webview_obj){
        let column_object = null;
        if(mode == "session_set" || mode == "add_column"){
            column_object = session_webview_obj;
        }else{
            column_object = document.getElementsByTagName("webview");
        }
        for (let index = 0; index < column_object.length; index++) {
            column_object[index].removeAttribute("opd_init_webview");
            column_object[index].addEventListener("dom-ready", function(){
                //Electron 外部URLオープン動作
                this.executeJavaScript(`
                    (()=>{
                        const is_new_client = Object.keys(document.querySelector('html').dataset).some(key=>['appEnv', 'appVersion'].includes(key));
                        const originalOpen = window.open.bind(window);
                        window.open = function(url, target, windowFeatures) {
                            try {
                                const parsedUrl = new URL(url, location.href);
                                //SSO認証などで認可されたドメインのポップアップを許可する
                                //処理重複を避けるため、ログイン系ページの判定はメインプロセス側で制御している
                                const authDomains = ['accounts.google.com', 'accounts.youtube.com', 'appleid.apple.com'];
                                if (parsedUrl.protocol === 'https:' && authDomains.includes(parsedUrl.host)) {
                                    return originalOpen(url, target, windowFeatures);
                                }
                                //その他の一般的なリンクはデフォルトブラウザで開くようにする
                                if (location.host !== parsedUrl.host && (!target || target === '_blank')) {
                                    opd_system.open_default_browser(parsedUrl.href);
                                }
                            } catch (e) {}
                        };
                        document.addEventListener('click', (event) => {
                            const target = event.target.closest('a');
                            const misskey_img_link_filter = target?.querySelector("canvas[title]") == undefined;
                            if(target && target.href && misskey_img_link_filter){
                                if(is_new_client && location.host == new URL(target.href).host) return;
                                event.preventDefault();
                                if(location.host != new URL(target.href).host){
                                    opd_system.open_default_browser(target.href);
                                }
                            }
                        });
                        document.addEventListener('auxclick', (event) => {
                            // 中クリックのみ処理する
                            if (event.button !== 1) return;

                            const target = event.target.closest('a');
                            const misskey_img_link_filter = target?.querySelector("canvas[title]") == undefined;
                            if(target && target.href && misskey_img_link_filter){
                                if(is_new_client && location.host == new URL(target.href).host) return;
                                event.preventDefault();
                                if(location.host != new URL(target.href).host){
                                    opd_system.open_default_browser(target.href);
                                }
                            }
                        })
                    })()
                `);
                //Twitterの新クライアントでナビゲーションバーの調整をする
                if(column_object[index].closest("div[opd_column_type]").getAttribute("opd_provider") === "twitter"){
                    const new_client_nav_css = `
                        /* ナビゲーションバーを従来の様に横配置にする */
                        div:has(> [data-bottom-bar]) {
                          position: fixed; inset: 0 auto 0 4px; z-index: 100;
                          display: flex; flex-direction: column; align-items: center; gap: 12px;
                          width: auto; max-width: none; height: fit-content; margin: auto 0;
                          & > [data-bottom-bar] {
                            flex-direction: column; width: 56px !important; height: auto !important;
                            & > :is(span, [inert]) { display: none }
                            & > div { flex: none; aspect-ratio: 1 }
                            & [aria-current] { background: #7f7f7f2e }
                          }
                          & > [data-compose-fab] { margin: 0 }
                        }
                        :root { --x-bottom-bar-clearance: 0px !important }
                    `;
                    this.executeJavaScript(`
                        //トップレベルではクライアント判定が難しいのでこうしている
                        if (['appEnv', 'appVersion'].some(k => k in document.documentElement.dataset)) {
                            const style = document.createElement('style');
                            style.setAttribute('opd_new_client_css', '');
                            style.textContent = ${JSON.stringify(new_client_nav_css)};
                            document.head.append(style);
                        }
                    `);
                }
                //UIカラーモード固定Cookie削除
                if(column_object[index].closest("div[opd_column_type]").getAttribute("opd_provider") == "twitter"){
                    this.executeJavaScript(`document.cookie = "night_mode=2; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=.x.com;path=/;"`)
                }
                //細いスクロールバー適用
                if(opd_system_settings.scrollbar_thin_mode && column_object[index].closest("div[opd_column_type]").getAttribute("opd_provider") != "misskey"){
                    column_object[index].insertCSS(`*{scrollbar-width: thin;}`);
                }
                //Blueskyレイアウトずれ防止
                if(column_object[index].closest("div[opd_column_type]").getAttribute("opd_provider") == "bluesky"){
                    column_object[index].insertCSS(`html{scrollbar-gutter: initial !important;}`);
                }
            });
            //アカウントセッション切り替え動作
            if(mode != "session_set"){
                const account_session_target = column_object[index].closest("div[opd_column_type]");
                account_session_target.getElementsByClassName("opd_change_session_btn")[0].addEventListener("click", function(){
                    const session_change_btn_parent = this.closest("div[opd_column_type]");
                    let session_name_dsp = "";
                    let session_name_setting = "default";
                    const column_type = session_change_btn_parent.getAttribute('opd_provider');
                    electron_opd_select_session(column_type, function(session_id, session_name){
                        const before_change_webview = session_change_btn_parent.getElementsByTagName("webview")[0];
                        const new_session_webview = document.createElement('webview');
                        for (let attr of before_change_webview.attributes) {
                            if(attr.name != 'partition'){
                                new_session_webview.setAttribute(attr.name, attr.value);
                            }
                        }
                        //ピン留めや表示されているパスのままセッション切り替えれるようにする
                        if(session_change_btn_parent.getAttribute("opd_column_type") == "explore"){
                            const explore_now_path = session_change_btn_parent.getAttribute("opd_pinned_path") || session_change_btn_parent.getAttribute("opd_explore_path");
                            new_session_webview.setAttribute("src", `https://x.com${explore_now_path}`);
                        }
                        if(session_id != "default_session"){
                            new_session_webview.setAttribute('partition', `persist:${session_id}`);
                            session_name_dsp = `@${session_name}`;
                            session_name_setting = session_name;
                        }else{
                            new_session_webview.setAttribute('partition', '');
                        }
                        session_change_btn_parent.getElementsByTagName("webview")[0].remove();
                        session_change_btn_parent.insertAdjacentElement('beforeend', new_session_webview);
                        append_object_css("session_set", session_change_btn_parent.getElementsByTagName("webview"));
                        session_change_btn_parent.setAttribute('opd_account_session', session_name_setting);
                        session_change_btn_parent.getElementsByClassName("dsp_column_now_session")[0].textContent = session_name_dsp;
                        column_settings_save("", last_load_profile);
                    });
                });
            }

            //ページ読み込みごとの処理(表示設定・カラム拡張機能の適用をする)
            column_object[index].addEventListener("did-finish-load", function(){
                let opd_column_div = this.closest("div[opd_column_type]");
                const column_sns_provider = opd_column_div.getAttribute('opd_provider');

                //ユーザー設定CSS挿入(サニタイズ済みのカスタムCSSを挿入)
                const user_custom_css = {
                    twitter: opd_system_settings.user_custom_css_twitter_sanitized,
                    //misskey: opd_system_settings.user_custom_css_misskey_sanitized,
                    //bluesky: opd_system_settings.user_custom_css_bluesky_sanitized,
                }[column_sns_provider];

                if(user_custom_css){
                    this.insertCSS(user_custom_css);
                }

                if(this.getAttribute("opd_webview_width_only") != ''){
                    let opd_column_banner_checkbox = opd_column_div.querySelector(".opd_banner");
                    let opd_column_top_visible_checkbox = opd_column_div.querySelector(".opd_top_bar");
                    let opd_column_tw_view_mode_opt = opd_column_div.querySelector(".opd_tw_view_mode");
                    let opd_column_hide_rt_tweet_opt = opd_column_div.querySelector(".opd_hide_rt_tweet");
                
                    //バナー表示ロード
                    if(this.opd_banner_key != null){
                        this.removeInsertedCSS(this.opd_banner_key);
                        this.opd_banner_key = null;
                    }
                    if(opd_column_banner_checkbox?.checked != true){
                        this.insertCSS(`div:has(> [data-bottom-bar]), header[role="banner"]{display:none !important;} ${hide_new_client_repair_banner_css}`).then((key)=>{
                            this.opd_banner_key = key;
                        })
                    }
                
                    //トップ検索欄等削除適用
                    if(this.opd_top_visible_key != null){
                        this.removeInsertedCSS(this.opd_top_visible_key);
                        this.opd_top_visible_key = null;
                    }
                    if(opd_column_top_visible_checkbox?.checked != true){
                        const top_back_btn_color_css = 'button[data-testid="app-bar-back"]{background-color: #ffffff33 !important;}button[data-testid="app-bar-back"]:hover{background-color: #ffffff4d !important;}';
                        if(this.closest("div[opd_column_type]").getAttribute("opd_column_type") == "explore"){
                            this.insertCSS(`${hide_old_top_mine_list_header_css}${hide_top_profile_header_css}${hide_top_arrow_css}[class*="pt-(--x-page-header-inset-top"], [class*="pt-(--x-page-header-inset-top"] + .border-b:has(a[href^="/i/lists"]), div[data-testid="primaryColumn"]>[tabindex="0"][aria-label]>div:nth-child(1){visibility: hidden; height: 0;top: calc(100vh - 60px) !important;position: sticky !important;backdrop-filter: blur(0px) !important;}[data-testid="app-bar-back"]{visibility: visible; filter: none;}${hide_old_list_header_css}${top_back_btn_color_css}`).then((key)=>{
                                this.opd_top_visible_key = key;
                            })
                        }else if(this.closest("div[opd_column_type]").getAttribute("opd_column_type") == "home"){
                            this.insertCSS(`${hide_old_top_mine_list_header_css}${hide_top_profile_header_css}${hide_top_arrow_css}[class*="pt-(--x-page-header-inset-top"], [class*="pt-(--x-page-header-inset-top"] + .border-b:has(a[href^="/i/lists"]), div[data-testid="primaryColumn"]>[tabindex="0"][aria-label]>div:nth-child(1){visibility: hidden; height: 0;top: calc(100vh - 60px) !important;position: sticky !important;backdrop-filter: blur(0px) !important;}[data-testid="app-bar-back"]{visibility: visible; filter: none;} [data-testid="primaryColumn"] div[role="progressbar"] + div:not([data-testid^="inline_reply"] *){visibility: hidden;height: 0;padding: 0;}${hide_old_list_header_css}${top_back_btn_color_css}`).then((key)=>{
                                this.opd_top_visible_key = key;
                            })
                        }else{
                            this.insertCSS(`${hide_old_top_mine_list_header_css}${hide_top_profile_header_css}${hide_top_arrow_css}[class*="pt-(--x-page-header-inset-top"], [class*="pt-(--x-page-header-inset-top"] + .border-b:has(a[href^="/i/lists"]), div[data-testid="primaryColumn"]>[tabindex="0"][aria-label]>div:nth-child(1){visibility: hidden; height: 0;top: calc(100vh - 60px) !important;position: sticky !important;backdrop-filter: blur(0px) !important;}[data-testid="app-bar-back"]{visibility: visible; filter: none;}${hide_old_list_header_css}${top_back_btn_color_css}`).then((key)=>{
                                this.opd_top_visible_key = key;
                            })
                        }
                    }
                
                    //RT非表示設定読み込み適用
                    if(this.opd_hide_rt_key != null){
                        this.removeInsertedCSS(this.opd_hide_rt_key);
                        this.opd_hide_rt_key = null;
                    }
                    if(opd_column_hide_rt_tweet_opt?.checked){
                        this.insertCSS('li:has(article svg[data-icon^="icon-repost"]){visibility: hidden; height: 1px; overflow: hidden;}div[data-testid="cellInnerDiv"]:has(a>span[data-testid="socialContext"]){visibility: hidden; height: 0;}').then((key)=>{
                            this.opd_hide_rt_key = key;
                        })
                    }
                
                    //ツイート表示項目設定読み込み適用
                    if(this.opd_content_filter_key != null){
                        this.removeInsertedCSS(this.opd_content_filter_key);
                        this.opd_content_filter_key = null;
                    }
                    opd_column_tw_view_mode_opt.value = opd_column_tw_view_mode_opt.getAttribute("column_tw_view_mode_val");
                    switch (opd_column_tw_view_mode_opt.value) {
                        case "1":
                            //テキストのみ
                            this.insertCSS(tweet_visible_ctrl_selectors.text_only).then((key)=>{
                                this.opd_content_filter_key = key;
                            })
                            break;
                        case "2":
                            //動画・画像のみ
                            this.insertCSS(tweet_visible_ctrl_selectors.media_only).then((key)=>{
                                this.opd_content_filter_key = key;
                            })
                            break;
                        case "3":
                            //テキストのみ(引用元も含む)
                            this.insertCSS(tweet_visible_ctrl_selectors.text_only_quote).then((key)=>{
                                this.opd_content_filter_key = key;
                            })
                            break;
                        case "4":
                            //動画・画像のみ(引用元も含む)
                            this.insertCSS(tweet_visible_ctrl_selectors.media_only_quote).then((key)=>{
                                this.opd_content_filter_key = key;
                            })
                            break;
                        default:
                            //すべて
                            break;
                    }
                }

                //カラム拡張機能を適用
                {
                    const column_type = opd_column_div.getAttribute("opd_column_type");
                    //自動更新(タイマー側は毎回 webview.opd_auto_reload を参照するので、差し替えるだけでよい)
                    this.opd_auto_reload = new OpdExtAutoReload();
                    this.opd_auto_reload.Init(this);
                    if(column_type === "home" || column_type === "explore" || column_type === "notification"){
                        //ポストコントローラー関係仕込み
                        const posts_controller = new OpdPostsController();
                        posts_controller.Init(this);
                    }
                    if(column_type === "home" || column_type === "explore"){
                        //メディアビューワー関連仕込み
                        const column_media_viewer_blocker = new OpdMediaViewerBlocker();
                        column_media_viewer_blocker.Init(this);
                    }
                    //ポストカラムの動作
                    if(this.closest('div[opd_column_type="post"]')){
                        //文章校正機能
                        const ext_text_review = new OpdExtTextReview();
                        const review_icon = opd_system.load_resource_to_b64(ui_icon_define.text_review);
                        const hashtag_icon = opd_system.load_resource_to_b64(ui_icon_define.hashtag_restore);
                        ext_text_review.Init(this, review_icon, hashtag_icon);
                    }
                }
            })
            //各カラム読み込み後の動作(初回のみ)
            column_object[index].addEventListener("did-finish-load", function(){
                let opd_column_div = this.closest("div[opd_column_type]");
                let opd_column_width_btn = opd_column_div.querySelector(".column_width_btn");
                let opd_column_width_select = opd_column_div.querySelector(".opd_column_size_preset");
                let opd_column_banner_checkbox = opd_column_div.querySelector(".opd_banner");
                let opd_column_top_visible_checkbox = opd_column_div.querySelector(".opd_top_bar");
                let opd_column_pinned_checkbox = opd_column_div.querySelector(".opd_pinned_btn");
                let opd_column_auto_reload_checkbox = opd_column_div.querySelector(".opd_a_reload_bar");
                let opd_column_auto_reload_time_reload = opd_column_div.querySelector(".opd_a_reload_time_setting");
                let opd_column_tw_view_mode_opt = opd_column_div.querySelector(".opd_tw_view_mode");
                let opd_column_scroll_to_top = opd_column_div.querySelector(".opd_column_scroll_to_top");
                let opd_column_hide_rt_tweet_opt = opd_column_div.querySelector(".opd_hide_rt_tweet");

                //設定パネルイベント
                if(mode != "session_set"){
                    opd_column_div.querySelector(".opd_settings_btn").addEventListener("click", function(){
                        const settings_panel = this.closest("div[opd_column_type]").querySelector(".dsp_column_settings_panel");
                        if(settings_panel.getAttribute("open") == null){
                            settings_panel.setAttribute("open", "");
                            settings_panel.style.display = "flex";
                        }else{
                            settings_panel.removeAttribute("open");
                            settings_panel.style.display = "none";
                        }
                    });
                }
                /**/
                if(mode != "session_set"){
                    opd_column_div.querySelector(".dsp_column_settings_panel_close_btn").addEventListener("click", function(){
                        const settings_panel = this.closest("div[opd_column_type]").querySelector(".dsp_column_settings_panel");
                        settings_panel.removeAttribute("open");
                        settings_panel.style.display = "none";
                    });
                    //設定パネル&ホバー時動作
                    opd_column_div.querySelector(".dsp_column_settings_panel").addEventListener("mouseover", function(){
                        opd_column_div.closest(".dsp_column").setAttribute("draggable", "false");
                    });
                    opd_column_div.querySelector(".dsp_column_settings_panel").addEventListener("mouseleave", function(){
                        opd_column_div.closest(".dsp_column").setAttribute("draggable", "true");
                    });
                }
                //設定パネルカラム幅設定
                if(opd_column_width_select != null){
                    switch (opd_column_div.getAttribute("opd_column_width")){
                        case '15':
                            opd_column_width_select.value = 0;
                            break;
                        case '20':
                            opd_column_width_select.value = 1;
                            break;
                        case '30':
                            opd_column_width_select.value = 2;
                            break;
                        default:
                            opd_column_width_select.value = 3;
                            break;
                    }
                    if(Number(opd_column_div.getAttribute("opd_column_width")) < 20){
                        this.closest("div[opd_column_type]").setAttribute("opd_column_mini", '');
                    }else{
                        this.closest("div[opd_column_type]").removeAttribute("opd_column_mini");
                    }
                    if(mode != "session_set"){
                        opd_column_width_select.addEventListener("change", function(){
                            let preset_rem = null;
                            switch (this.value){
                                case '0':
                                    preset_rem = 15;
                                    break;
                                case '1':
                                    preset_rem = 20;
                                    break;
                                case '2':
                                    preset_rem = 30;
                                    break;
                                default:
                                    preset_rem = 30;
                                    break;
                            }
                            if(preset_rem < 20){
                                this.closest("div[opd_column_type]").setAttribute("opd_column_mini", '');
                            }else{
                                this.closest("div[opd_column_type]").removeAttribute("opd_column_mini");
                            }
                            this.closest("div[opd_column_type]").setAttribute("opd_column_width", preset_rem);
                            this.closest("div[opd_column_type]").style.width = `${preset_rem}rem`;
                            column_settings_save("", last_load_profile);
                        });
                    };
                }
                //カラム横幅設定イベント
                if(mode != "session_set"){
                    opd_column_width_btn.addEventListener("click", function(){
                        const btn_obj = this;
                        const now_width = btn_obj.closest("div[opd_column_type]").getAttribute("opd_column_width");
                        let column_width_preset  = btn_obj.closest("div[opd_column_type]").querySelector(".opd_column_size_preset");
                        //let setting_width = prompt("カラム横幅のremを半角数字で入力\r\n目安 小:15 中:20 大:30 初期値:30\r\n11以下は入力できません", now_width);
                        let setting_width = electron_opd_msg_box('prompt', 'カラム幅設定', 'カラム横幅のremを半角数字で入力<br>目安 小:15 中:20 大:30<br>初期値:30 11以下は入力できません', '11', now_width, function(input_value){
                            if(input_value != null){
                                const setting_width_num = input_value;
                                if(setting_width_num != NaN && setting_width_num > 11){
                                    btn_obj.closest("div[opd_column_type]").setAttribute("opd_column_width", setting_width_num);
                                    btn_obj.closest("div[opd_column_type]").style.width = `${setting_width_num}rem`;
                                    column_settings_save("", last_load_profile);
                                    switch (setting_width_num){
                                        case 15:
                                            column_width_preset.value = 0;
                                            break;
                                        case 20:
                                            column_width_preset.value = 1;
                                            break;
                                        case 30:
                                            column_width_preset.value = 2;
                                            break;
                                        default:
                                            column_width_preset.value = 3;
                                            break;
                                    }
                                    if(setting_width_num < 20){
                                        btn_obj.closest("div[opd_column_type]").setAttribute("opd_column_mini", '');
                                    }else{
                                        btn_obj.closest("div[opd_column_type]").removeAttribute("opd_column_mini");
                                    }
                                }else{
                                    opd_system.opd_custom_dialog('カラム幅設定', "正しい値を入力してください");
                                }
                            }
                        });
                    });
                }
                //他SNSカラム対応
                if(this.getAttribute("opd_webview_width_only") != ''){
                    //自動更新初期適用
                    if(opd_column_auto_reload_checkbox != null){
                        //Home, Exproleカラムホバー中 自動更新上部遷移停止
                        opd_column_div.querySelector("webview").addEventListener("mouseover", function(){
                            this.setAttribute("auto_reload_mouse_hover", "true");
                        });
                        opd_column_div.querySelector("webview").addEventListener("mouseleave", function(){
                            this.setAttribute("auto_reload_mouse_hover", "false");
                        });

                        if(mode != "session_set"){
                            opd_column_auto_reload_time_reload.addEventListener("change", function(){
                                const auto_reload_time = opd_column_div.querySelector(".opd_a_reload_time_setting");
                                if(Number(auto_reload_time.value) >= 1){
                                    opd_system.opd_custom_dialog('自動更新設定', `自動更新の秒数を${auto_reload_time.value}秒に設定しました`);
                                    column_settings_save("", last_load_profile);
                                }else{
                                    opd_system.opd_custom_dialog('自動更新設定', `1秒以上の秒数を入力してください`);
                                    auto_reload_time.value = '10';
                                    column_settings_save("", last_load_profile);
                                }
                            });
                        }
                        //初期チェック動作(セッション切替時は古いタイマーを止めて再度設定する)
                        if(opd_column_auto_reload_checkbox.checked){
                            const auto_reload_time_input = opd_column_div.querySelector(".opd_a_reload_time_setting");
                            auto_reload_time_input.disabled = true;
                            clearInterval(opd_column_div.opd_auto_reload_int);
                            opd_column_div.opd_auto_reload_int = setInterval(function(){
                                //カラムが閉じられていたらタイマーを止める
                                if(!opd_column_div.isConnected){
                                    clearInterval(opd_column_div.opd_auto_reload_int);
                                    return;
                                }

                                const target_webview = opd_column_div.querySelector("webview");
                                if(!target_webview?.opd_auto_reload) return;
                                let path_name;
                                try{
                                    path_name = new URL(target_webview.getURL()).pathname;
                                }catch(e){
                                    return;
                                }
                                if(['/home', '/search'].includes(path_name) || path_name.startsWith('/i/lists')){
                                    if(target_webview.getAttribute("auto_reload_mouse_hover") == "false"){
                                        target_webview.opd_auto_reload.Reload(target_webview);
                                        setTimeout(() => {
                                            target_webview.executeJavaScript("window.scrollTo({ top: 0, behavior: 'auto' })");
                                        }, 100);
                                    }
                                }
                            }, Number(auto_reload_time_input.value) * 1000);
                        }
                    }
                    if(mode != "session_set"){
                        //バナーチェックイベント
                        opd_column_banner_checkbox?.addEventListener("change", async function(){
                            column_settings_save("", last_load_profile);
                            let banner_mode_target_object = this.closest("div[opd_column_type]").querySelector("webview");
                            if(banner_mode_target_object.opd_banner_key != null){
                                banner_mode_target_object.removeInsertedCSS(banner_mode_target_object.opd_banner_key);
                                banner_mode_target_object.opd_banner_key = null;
                            }
                            if(this.checked != true){
                                banner_mode_target_object.insertCSS(`div:has(> [data-bottom-bar]), header[role="banner"]{display:none !important;} ${hide_new_client_repair_banner_css}`).then((key)=>{
                                    banner_mode_target_object.opd_banner_key = key;
                                })
                            }
                        });

                        //トップ検索欄等削除イベント
                        opd_column_top_visible_checkbox?.addEventListener("change", async function(){
                            column_settings_save("", last_load_profile);
                            let topvisible_mode_target_object = this.closest("div[opd_column_type]").querySelector("webview");
                            if(topvisible_mode_target_object.opd_top_visible_key != null){
                                topvisible_mode_target_object.removeInsertedCSS(topvisible_mode_target_object.opd_top_visible_key);
                                topvisible_mode_target_object.opd_top_visible_key = null;
                            }
                            if(this.checked != true){
                                const top_back_btn_color_css = 'button[data-testid="app-bar-back"]{background-color: #ffffff33 !important;}button[data-testid="app-bar-back"]:hover{background-color: #ffffff4d !important;}';
                                if(this.closest("div[opd_column_type]").getAttribute("opd_column_type") == "explore"){
                                    topvisible_mode_target_object.insertCSS(`${hide_old_top_mine_list_header_css}${hide_top_profile_header_css}${hide_top_arrow_css}[class*="pt-(--x-page-header-inset-top"], [class*="pt-(--x-page-header-inset-top"] + .border-b:has(a[href^="/i/lists"]), div[data-testid="primaryColumn"]>[tabindex="0"][aria-label]>div:nth-child(1){visibility: hidden; height: 0;top: calc(100vh - 60px) !important;position: sticky !important;backdrop-filter: blur(0px) !important;}[data-testid="app-bar-back"]{visibility: visible; filter: none;}${hide_old_list_header_css}${top_back_btn_color_css}`).then((key)=>{
                                        topvisible_mode_target_object.opd_top_visible_key = key;
                                    })
                                }else if(this.closest("div[opd_column_type]").getAttribute("opd_column_type") == "home"){
                                    topvisible_mode_target_object.insertCSS(`${hide_old_top_mine_list_header_css}${hide_top_profile_header_css}${hide_top_arrow_css}[class*="pt-(--x-page-header-inset-top"], [class*="pt-(--x-page-header-inset-top"] + .border-b:has(a[href^="/i/lists"]), div[data-testid="primaryColumn"]>[tabindex="0"][aria-label]>div:nth-child(1){visibility: hidden; height: 0;top: calc(100vh - 60px) !important;position: sticky !important;backdrop-filter: blur(0px) !important;}[data-testid="app-bar-back"]{visibility: visible; filter: none;} [data-testid="primaryColumn"] div[role="progressbar"] + div:not([data-testid^="inline_reply"] *){visibility: hidden;height: 0;padding: 0;}${hide_old_list_header_css}${top_back_btn_color_css}`).then((key)=>{
                                        topvisible_mode_target_object.opd_top_visible_key = key;
                                    })
                                }else{
                                    topvisible_mode_target_object.insertCSS(`${hide_old_top_mine_list_header_css}${hide_top_profile_header_css}${hide_top_arrow_css}[class*="pt-(--x-page-header-inset-top"], [class*="pt-(--x-page-header-inset-top"] + .border-b:has(a[href^="/i/lists"]), div[data-testid="primaryColumn"]>[tabindex="0"][aria-label]>div:nth-child(1){visibility: hidden; height: 0;top: calc(100vh - 60px) !important;position: sticky !important;backdrop-filter: blur(0px) !important;}[data-testid="app-bar-back"]{visibility: visible; filter: none;}${hide_old_list_header_css}${top_back_btn_color_css}`).then((key)=>{
                                        topvisible_mode_target_object.opd_top_visible_key = key;
                                    })
                                }
                            }
                        });
                    }
                    //Exproleピン止め
                    if(opd_column_pinned_checkbox != null){
                        if(mode != "session_set"){
                            opd_column_pinned_checkbox.addEventListener("click", async function(){
                                if(this.checked){
                                    if(await opd_system.opd_custom_dialog('ピン止め', "この場所でピン止めしますか?")){
                                        const now_path = this.closest("div[opd_column_type]").getAttribute("opd_explore_path");
                                        this.closest("div[opd_column_type]").setAttribute("opd_pinned_path",now_path);
                                        column_settings_save("", last_load_profile);
                                    }else{
                                        this.checked = false;
                                    }
                                }else{
                                    if(await opd_system.opd_custom_dialog('ピン止め', "ピン止めを解除します")){
                                        this.closest("div[opd_column_type]").setAttribute("opd_pinned_path","");
                                        column_settings_save("", last_load_profile);
                                        this.checked = false;
                                    }else{
                                        this.checked = true;
                                    }
                                }
                            });
                        }
                    }
                    //自動更新モードイベント
                    if(opd_column_auto_reload_checkbox != null){
                        if(mode != "session_set"){
                            opd_column_auto_reload_checkbox.addEventListener("click", function(){
                                const auto_reload_column_div = this.closest("div[opd_column_type]");
                                const auto_reload_time_input = auto_reload_column_div.querySelector(".opd_a_reload_time_setting");
                                clearInterval(auto_reload_column_div.opd_auto_reload_int);
                                if(this.checked){
                                    auto_reload_time_input.disabled = true;
                                    auto_reload_column_div.opd_auto_reload_int = setInterval(function(){
                                        //カラムが閉じられていたらタイマーを止める
                                        if(!auto_reload_column_div.isConnected){
                                            clearInterval(auto_reload_column_div.opd_auto_reload_int);
                                            return;
                                        }

                                        const target_webview = auto_reload_column_div.querySelector("webview");
                                        if(!target_webview?.opd_auto_reload) return;
                                        let path_name;
                                        try{
                                            path_name = new URL(target_webview.getURL()).pathname;
                                        }catch(e){
                                            return;
                                        }
                                        if(['/home', '/search'].includes(path_name) || path_name.startsWith('/i/lists')){
                                            if(target_webview.getAttribute("auto_reload_mouse_hover") == "false"){
                                                target_webview.opd_auto_reload.Reload(target_webview);
                                                setTimeout(() => {
                                                    target_webview.executeJavaScript("window.scrollTo({ top: 0, behavior: 'auto' })");
                                                }, 100);
                                            }
                                        }
                                    }, Number(auto_reload_time_input.value) * 1000);
                                }else{
                                    auto_reload_time_input.disabled = false;
                                }
                                column_settings_save("", last_load_profile);
                            });
                        }
                    }
                    /*if(this.closest("div[opd_column_type]").getAttribute("opd_column_type") == "explore" || this.closest("div[opd_column_type]").getAttribute("opd_column_type") == "home"){
                    
                    }*/
                    //RT非表示変更イベント
                    if(mode != "session_set"){
                        if(opd_column_hide_rt_tweet_opt != null){
                            opd_column_hide_rt_tweet_opt.addEventListener("change", function(){
                                const target_webview = this.closest("div[opd_column_type]").querySelector("webview");
                                if(target_webview.opd_hide_rt_key != null){
                                    target_webview.removeInsertedCSS(target_webview.opd_hide_rt_key);
                                    target_webview.opd_hide_rt_key = null;
                                }
                                if(this.checked){
                                    target_webview.insertCSS('li:has(article svg[data-icon^="icon-repost"]){visibility: hidden; height: 1px; overflow: hidden;}div[data-testid="cellInnerDiv"]:has(a>span[data-testid="socialContext"]){visibility: hidden; height: 0;}').then((key)=>{
                                        target_webview.opd_hide_rt_key = key;
                                    })
                                }
                                column_settings_save("", last_load_profile);
                            })
                        }
                        //ツイート表示モードイベント
                        opd_column_tw_view_mode_opt.addEventListener("change", function(){
                            //再読み込み時に初期値へ戻らないよう属性も更新する
                            this.setAttribute("column_tw_view_mode_val", this.value);
                            column_settings_save("", last_load_profile);
                            let tw_view_mode_target_object = this.closest("div[opd_column_type]").querySelector("webview");
                            if(tw_view_mode_target_object.opd_content_filter_key != null){
                                tw_view_mode_target_object.removeInsertedCSS(tw_view_mode_target_object.opd_content_filter_key);
                                tw_view_mode_target_object.opd_content_filter_key = null;
                            }
                            switch (this.value) {
                                case "1":
                                    //テキストのみ
                                    tw_view_mode_target_object.insertCSS(tweet_visible_ctrl_selectors.text_only).then((key)=>{
                                        tw_view_mode_target_object.opd_content_filter_key = key;
                                    })
                                    break;
                                case "2":
                                    //動画・画像のみ
                                    tw_view_mode_target_object.insertCSS(tweet_visible_ctrl_selectors.media_only).then((key)=>{
                                        tw_view_mode_target_object.opd_content_filter_key = key;
                                    })
                                    break;
                                case "3":
                                    //テキストのみ(引用元も含む)
                                    tw_view_mode_target_object.insertCSS(tweet_visible_ctrl_selectors.text_only_quote).then((key)=>{
                                        tw_view_mode_target_object.opd_content_filter_key = key;
                                    })
                                    break;
                                case "4":
                                    //動画・画像のみ(引用元も含む)
                                    tw_view_mode_target_object.insertCSS(tweet_visible_ctrl_selectors.media_only_quote).then((key)=>{
                                        tw_view_mode_target_object.opd_content_filter_key = key;
                                    })
                                    break;
                                default:
                                    //すべて
                                    break;
                            }
                        })
                    }
                }
                //カラムバー空白領域クリックでトップにスクロール
                if(mode != "session_set"){
                    opd_column_scroll_to_top.addEventListener("click", () => { opd_column_div.querySelector("webview").executeJavaScript('location.host === "misskey.io" ? document.querySelector("._pageScrollable")?.scrollTo({ top: 0, behavior: "auto" }) : scrollTo({ top: 0, behavior: "auto" })'); });
                }

            }, { once: true })
            //exploreURL検出処理
            const opd_column_mutate = column_object[index].closest("div[opd_column_type]");
            if(opd_column_mutate.getAttribute("opd_column_type") == 'explore'){
                mutate_url(opd_column_mutate);
            }
        }
    }
    //URL, ページタイトル監視
    function mutate_url(element){
        let exp_object = element.querySelector("webview");
        exp_object.addEventListener("did-navigate-in-page", function(){
            const now_url = new URL(this.getURL());
            element.setAttribute("opd_explore_path", `${now_url.pathname}${now_url.search}`);
            column_settings_save("", last_load_profile);
        })
        exp_object.addEventListener("page-title-updated", function(){
            const now_text = this.getTitle();
            element.setAttribute("opd_explore_title", now_text);
            column_settings_save("", last_load_profile);
       })
    }
    //メインバーイベント
    document.getElementById("init_settings").addEventListener("click", function(){
        /*chrome.storage.local.remove("opd_settings", function(value){
            alert("設定を初期化しました。再読み込みしてください。");
        });*/
        opd_system.opd_custom_dialog('設定初期化', "未実装")
    });
    //画像付きを開いた時の自動スクロール阻止
    document.querySelector("#main_rack_element").addEventListener("scrollend", function(){
        document.querySelector("#main_rack_element").scrollTop = 0;
    })
    //二段表示
    document.getElementById("second_rack").addEventListener("click", async function(){
        if(second_rack_mode == false){
            //document.querySelector("#main_rack_element").style.height = "50vh";
            document.querySelector("#first_rack_element").style.height = "50%";
            document.querySelector("#second_rack_element").style.height = "50%";
            //const second_rack_empty_html = `<section draggable="false" id="column_%column_num%" class="dsp_column dsp_column_second_emptycolumn"><div opd_column_type="second_empty_column" style="height: calc(100% - 20px);min-width: 30rem;display: flex;align-items: center;justify-content: center;"><p>2段目<br>1段目のカラムが配置できます</p></div></section>`;
            const second_rack_default_html = default_element.second_empty_column.html.replaceAll("%column_num%", create_random_id()).replace("%column_banner_ch%", "").replace("%column_tw_view_mode%", "0");
            document.querySelector("#second_rack_element").insertAdjacentHTML("beforeend", second_rack_default_html);
            /*for (let index = 0; index < document.querySelectorAll('.dsp_column[draggable="true"]').length; index++) {
                document.querySelectorAll('.dsp_column[draggable="true"]')[index].style.height = "calc(100% - 25px)";
            }*/
            //document.querySelector("style[second_column_css]").textContent = `.dsp_column[draggable="true"]{height:calc(100% - 25px)}`;
            //document.querySelector(".dsp_column_second_emptycolumn").scrollIntoView({behavior: "smooth",inline: "end"});
            //append_object_css();
            column_dd("second_column", document.querySelectorAll('section.dsp_column_second_emptycolumn'));
            //column_close();
            column_settings_save("", last_load_profile);
            second_rack_mode = true;
            document.querySelector("#second_rack").value = "Single Rack";
            document.querySelector(".dsp_btn_second_rack_img").style.backgroundImage = `url(${opd_system.load_resource(ui_icon_define.column_single_rack)})`;
        }else{
            if(await opd_system.opd_custom_dialog('カラム段切り替え', "1段表示にします。\r\n2段目のカラムは全て閉じられます")){
                document.querySelector("#second_rack_element").textContent = "";
                document.querySelector("style[second_column_css]").textContent = ``;
                document.querySelector("#first_rack_element").style.height = "100%";
                document.querySelector("#second_rack_element").style.height = "0";
                document.querySelector("#second_rack_element").style.height = "0";
                //append_object_css();
                //column_dd();
                column_settings_save("", last_load_profile);
                second_rack_mode = false;
                document.querySelector("#second_rack").value = "Second Rack";
                document.querySelector(".dsp_btn_second_rack_img").style.backgroundImage = `url(${opd_system.load_resource(ui_icon_define.column_second_rack)})`;
            }
        }
    });
    //プロファイルローダー
    document.getElementById("profile_load_save").addEventListener("click", function(){
        window.open(opd_system.load_resource("profile_debug.html"), "OPD-Profile-Loader", 'width=720, height=600');
    });
    //ポストカラム追加
    //TODO: カラム追加周りの処理をもっと簡略化すること
    document.getElementById("add_post").addEventListener("click", function(){
        const empty_column = document.querySelector(".dsp_column_emptycolumn");
        const first_column = empty_column?.closest('div')?.querySelector('section[draggable="true"]');
        const add_target_column = (is_shift_pressed && first_column) ? first_column : empty_column;

        const new_column = default_element["post"]["html"].replaceAll("%column_num%", create_random_id()).replaceAll("%column_width_num%", "30").replaceAll("%column_account_session_name_setting%", "default").replaceAll("%column_account_session_name%", "").replaceAll("%column_account_session_name_dsp%", "");
        add_target_column.insertAdjacentHTML("beforebegin", new_column);
        add_target_column.scrollIntoView({behavior: "smooth",inline: "end"});
        const all_webview = document.querySelectorAll('#main_rack_element webview[opd_init_webview]');
        append_object_css("add_column", all_webview);
        column_dd("add_column", all_webview);
        column_close("add_column", all_webview);
        column_settings_save("", last_load_profile);
    });
    //タイムラインカラム追加
    document.getElementById("add_timeline").addEventListener("click", function(){
        const empty_column = document.querySelector(".dsp_column_emptycolumn");
        const first_column = empty_column?.closest('div')?.querySelector('section[draggable="true"]');
        const add_target_column = (is_shift_pressed && first_column) ? first_column : empty_column;

        const new_column = default_element["home"]["html"].replaceAll("%column_num%", create_random_id()).replace("%column_banner_ch%", "").replace("%column_top_bar_ch%", "checked").replace("%column_tw_view_mode%", "0").replaceAll("%column_width_num%", "30").replaceAll("%column_auto_reload_ch%", "").replaceAll("%column_auto_reload_time%", "10000").replaceAll("%column_account_session_name_setting%", "default").replaceAll("%column_account_session_name%", "").replaceAll("%column_account_session_name_dsp%", "");
        add_target_column.insertAdjacentHTML("beforebegin", new_column);
        add_target_column.scrollIntoView({behavior: "smooth",inline: "end"});
        const all_webview = document.querySelectorAll('#main_rack_element webview[opd_init_webview]');
        append_object_css("add_column", all_webview);
        column_dd("add_column", all_webview);
        column_close("add_column", all_webview);
        column_settings_save("", last_load_profile);
    });
    //通知カラム追加
    document.getElementById("add_notify").addEventListener("click", function(){
        const empty_column = document.querySelector(".dsp_column_emptycolumn");
        const first_column = empty_column?.closest('div')?.querySelector('section[draggable="true"]');
        const add_target_column = (is_shift_pressed && first_column) ? first_column : empty_column;

        const new_column = default_element["notification"]["html"].replaceAll("%column_num%", create_random_id()).replace("%column_banner_ch%", "").replace("%column_top_bar_ch%", "checked").replace("%column_tw_view_mode%", "0").replaceAll("%column_width_num%", "30").replaceAll("%column_account_session_name_setting%", "default").replaceAll("%column_account_session_name%", "").replaceAll("%column_account_session_name_dsp%", "");
        add_target_column.insertAdjacentHTML("beforebegin", new_column);
        add_target_column.scrollIntoView({behavior: "smooth",inline: "end"});
        const all_webview = document.querySelectorAll('#main_rack_element webview[opd_init_webview]');
        append_object_css("add_column", all_webview);
        column_dd("add_column", all_webview);
        column_close("add_column", all_webview);
        column_settings_save("", last_load_profile);
    });
    //Explore(ユニバーサル)カラム追加
    document.getElementById("add_explore").addEventListener("click", function(){
        const empty_column = document.querySelector(".dsp_column_emptycolumn");
        const first_column = empty_column?.closest('div')?.querySelector('section[draggable="true"]');
        const add_target_column = (is_shift_pressed && first_column) ? first_column : empty_column;

        const new_column = default_element["explore"]["html"].replaceAll("%column_save_path%", "/explore").replaceAll("%column_num%", create_random_id()).replace("%column_banner_ch%", "").replace("%column_top_bar_ch%", "checked").replace("%column_tw_view_mode%", "0").replaceAll("%column_pinned_save_path%", "").replaceAll("%column_width_num%", "30").replaceAll("%column_auto_reload_ch%", "").replaceAll("%column_auto_reload_time%", "10000").replaceAll("%column_account_session_name_setting%", "default").replaceAll("%column_account_session_name%", "").replaceAll("%column_account_session_name_dsp%", "");
        add_target_column.insertAdjacentHTML("beforebegin", new_column);
        add_target_column.scrollIntoView({behavior: "smooth",inline: "end"});
        const all_webview = document.querySelectorAll('#main_rack_element webview[opd_init_webview]');
        append_object_css("add_column", all_webview);
        column_dd("add_column", all_webview);
        column_close("add_column", all_webview);
        column_settings_save("", last_load_profile);
    });
    //他SNSカラム Electronのみ実装
    //Misskeyカラム追加
    document.getElementById("add_misskey").addEventListener("click", function(){
        const empty_column = document.querySelector(".dsp_column_emptycolumn");
        const first_column = empty_column?.closest('div')?.querySelector('section[draggable="true"]');
        const add_target_column = (is_shift_pressed && first_column) ? first_column : empty_column;

        const new_column = default_element["misskey"]["html"].replaceAll("%column_num%", create_random_id()).replaceAll("%column_width_num%", "30").replaceAll("%column_account_session_name_setting%", "default").replaceAll("%column_account_session_name%", "").replaceAll("%column_account_session_name_dsp%", "");
        add_target_column.insertAdjacentHTML("beforebegin", new_column);
        add_target_column.scrollIntoView({behavior: "smooth",inline: "end"});
        const all_webview = document.querySelectorAll('#main_rack_element webview[opd_init_webview]');
        append_object_css("add_column", all_webview);
        column_dd("add_column", all_webview);
        column_close("add_column", all_webview);
        column_settings_save("", last_load_profile);
    });
    //BlueSkyカラム追加
    document.getElementById("add_bsky").addEventListener("click", function(){
        const empty_column = document.querySelector(".dsp_column_emptycolumn");
        const first_column = empty_column?.closest('div')?.querySelector('section[draggable="true"]');
        const add_target_column = (is_shift_pressed && first_column) ? first_column : empty_column;

        const new_column = default_element["bsky"]["html"].replaceAll("%column_num%", create_random_id()).replaceAll("%column_width_num%", "30").replaceAll("%column_account_session_name_setting%", "default").replaceAll("%column_account_session_name%", "").replaceAll("%column_account_session_name_dsp%", "");
        add_target_column.insertAdjacentHTML("beforebegin", new_column);
        add_target_column.scrollIntoView({behavior: "smooth",inline: "end"});
        const all_webview = document.querySelectorAll('#main_rack_element webview[opd_init_webview]');
        append_object_css("add_column", all_webview);
        column_dd("add_column", all_webview);
        column_close("add_column", all_webview);
        column_settings_save("", last_load_profile);
    });
    //セッションマネージャー
    document.getElementById("open_session_manager").addEventListener("click", async function(){
        opd_system.open_session_manager_window();
    });
    //システム設定
    document.getElementById("open_system_settings").addEventListener("click", async function(){
        opd_system.open_system_settings_window();
    });
    //プロファイル保存ボタン
    document.getElementById("profile_save").addEventListener("click", async function(){
        if(await opd_system.opd_custom_dialog('プロファイル作成', "現在の構成でプロファイルを作成します")){
            let profile = column_settings_save("profile_out");
            const save_object = {name:"user_profile", profile:profile.column_settings};
            profile_store.push(save_object);
            await opd_system.opd_set_data_store('opd_profile_store',JSON.stringify(profile_store)).then(function () {
                let profile_list_btn_html = "";
                //プロファイルリスト初期化
                for (let index = 0; index < profile_store.length; index++) {
                    profile_list_btn_html += `<div class="dsp_btn_parent" id="userProfile-${index}"><div class="dsp_btn_change_profile_btn">P${index}</div></div>`;
                }
                document.querySelector("#profile_btn_list").innerHTML = profile_list_btn_html;
                create_profile_list_btn();
            });
        }
    });
    //プロファイル削除ボタン
    document.getElementById("profile_delete").addEventListener("click", async function(){
        electron_opd_msg_box('prompt', '削除プロファイル入力', '削除するプロファイル番号を半角入力<br>※削除後、残ったプロファイル番号は0から再度割り振られます。', '0', '0', async function(input_value){
            //const delete_num = Number(prompt("削除するプロファイル番号を半角入力"));
            if(last_load_profile != input_value){
                if(await opd_system.opd_custom_dialog('プロファイル削除', `プロファイル${input_value}を削除しますか?\r\n`)){
                    let after_profile_num = null;
                    profile_store.splice(input_value, 1);
                    opd_system.opd_set_data_store('opd_profile_store', JSON.stringify(profile_store)).then(function () {
                        //
                        opd_system.opd_get_data_store('opd_settings').then(function(load_value){
                            if(last_load_profile<input_value){
                                after_profile_num = last_load_profile;
                            }else{
                                after_profile_num = last_load_profile - 1;
                            }
                            if(after_profile_num < 0){
                                after_profile_num = 0;
                            }
                            last_load_profile = after_profile_num;
                            //
                            let load_setting = JSON.parse(load_value.opd_settings);
                            load_setting.last_load_profile = after_profile_num;
                            opd_system.opd_set_data_store('opd_settings', JSON.stringify(load_setting)).then(function (){
                                let profile_list_btn_html = "";
                                //プロファイルリスト初期化
                                for (let index = 0; index < profile_store.length; index++) {
                                    profile_list_btn_html += `<div class="dsp_btn_parent" id="userProfile-${index}"><div class="dsp_btn_change_profile_btn">P${index}</div></div>`;
                                }
                                document.querySelector(".profile_val_now").textContent = after_profile_num;
                                document.querySelector("#profile_btn_list").innerHTML = profile_list_btn_html;
                                create_profile_list_btn();
                                });
                            });
                        });
                    }
                }else{
                    opd_system.opd_custom_dialog('プロファイル削除', "表示中のプロファイルは削除できません");
                }
            })
        });
    //カラム移動
    function column_dd(mode, session_webview_obj){
        let column_object = null;
        if(mode == "second_column" || mode =="init"){
            column_object = session_webview_obj;
        }else{
            column_object = document.getElementsByTagName("webview");
        }
        if(mode == undefined){
            column_object = document.getElementsByTagName("webview");
        }
        //
        //let column_class = document.querySelectorAll(".dsp_column");
        let column_copy_source = null;
        for (let index = 0; index < column_object.length; index++) {
            const section_obj = column_object[index].closest('section.dsp_column');
            section_obj.addEventListener("dragstart", function(ev){
                column_copy_source = this;
                ev.dataTransfer.setData('text/plain', ev.target.id);
            });
            section_obj.addEventListener("dragover", function(ev){
                ev.preventDefault();
                if(!window.matchMedia("(prefers-color-scheme: dark)").matches){
                    this.style.borderLeft = '15px solid #2e2e2e';
                }else{
                    this.style.borderLeft = '15px solid #a3a3a3';
                }
                
            });
            section_obj.addEventListener("dragleave", function(){
                this.style.borderLeft = '';
            });
            section_obj.addEventListener("drop", function(ev){
                ev.preventDefault();
                //移動時初期表示設定
                //bn_twview_mode(this.querySelector("webview"));
                //exploreのURLセット
                //移動セット
                const dt_id = ev.dataTransfer.getData('text/plain');
                const dr_elem = document.getElementById(dt_id);
                if(dr_elem != null){
                    if(dr_elem?.querySelector("div")?.getAttribute("opd_column_type") == 'explore'){
                        // && dr_elem.querySelector("div").querySelector("webview").src != `https://x.com${dr_elem.querySelector("div").getAttribute("opd_explore_path")}`
                        if(dr_elem.querySelector("div").getAttribute("opd_pinned_path") != ""){
                            dr_elem.querySelector("div").querySelector("webview").src = `https://x.com${dr_elem.querySelector("div").getAttribute("opd_pinned_path")}`;
                        }else{
                            dr_elem.querySelector("div").querySelector("webview").src = `https://x.com${dr_elem.querySelector("div").getAttribute("opd_explore_path")}`;
                        }
                    }
                    this.parentNode.insertBefore(dr_elem, this);
                    this.style.borderLeft = '';
                    //append_object_css();
                    //column_dd();
                    column_settings_save("", last_load_profile);
                }else{
                    this.style.borderLeft = '';
                }
            })
        }
    }
    //カラム終了
    function column_close(mode, session_webview_obj){
        let column_object = null;
        if(mode == "session_set" || mode == "add_column"){
            column_object = session_webview_obj;
        }else{
            column_object = document.getElementsByTagName("webview");
        }
        if(mode == undefined){
            column_object = document.getElementsByTagName("webview");
        }
        for (let index = 0; index < column_object.length; index++) {
            column_object[index].closest("div[opd_column_type]").querySelector(".column_close_btn").addEventListener("click", async function(){
                const pin_checkbox = this.closest(".dsp_column").querySelector(".opd_pinned_btn")?.checked;
                if(pin_checkbox == false || pin_checkbox == undefined){
                    this.closest(".dsp_column").remove();
                    //append_object_css();
                    //column_dd();
                    column_settings_save("", last_load_profile);
                }else{
                    if(await opd_system.opd_custom_dialog('カラムのクローズ', "ピン止めされているカラムです\r\nカラムを閉じますか？")){
                        this.closest(".dsp_column").remove();
                        //append_object_css();
                        //column_dd();
                        column_settings_save("", last_load_profile);
                    }
                }
            })
        }
    }
    //カラム構成保存
    function column_settings_save(mode, profile_num){
        let settings_array = {
            column_settings:[],
            version:opd_system.opd_version()
        };
        for (let index = 0; index < document.querySelectorAll("#opd_main_element div[opd_column_type]").length; index++) {
            let banner_checked = null;
            let top_visible_checked = null;
            let tw_view_type = null;
            let column_open_path = null;
            let column_pinned_save_path = null;
            let column_page_title = null;
            let column_width_value = null;
            let column_auto_reload = null;
            let column_auto_reload_time = 10000;
            let column_session_name = null;
            let column_sns_provider = null;
            let column_hide_rt = null;
            //アカウントセッション
            if(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_account_session") != null){
                column_session_name = document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_account_session");
            }else{
                column_session_name = "default";
            }
            //SNSプロバイダ
            if(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_provider") != null){
                column_sns_provider = document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_provider");
            }
            //バナー表示
            if(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].querySelector(".opd_banner")?.checked == true){
                banner_checked = true;
            }else{
                banner_checked = false;
            }
            //トップ検索欄等 
            if(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].querySelector(".opd_top_bar")?.checked == true){
                top_visible_checked = true;
            }else{
                top_visible_checked = false;
            }
            //RT非表示
            if(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].querySelector(".opd_hide_rt_tweet")?.checked == true){
                column_hide_rt = true;
            }else{
                column_hide_rt = false;
            }
            //ツイート表示モード
            if(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].querySelector(".opd_tw_view_mode")?.value != undefined){
                tw_view_type = document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].querySelector(".opd_tw_view_mode").value;
            }else{
                tw_view_type = "0";
            }
            //横幅設定
            if(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_column_width") != "null"){
                column_width_value = document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_column_width");
            }
            //exploreの処理
            if(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_column_type") == 'explore'){
                column_open_path = document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_explore_path");
                //ピン止め
                column_pinned_save_path = document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_pinned_path");
                //タイトル
                column_page_title = document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_explore_title");
            }else{
                column_open_path = "";
                column_pinned_save_path = "";
            }
            //自動更新
            if(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_column_type") == 'explore' || document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_column_type") == 'home'){
                if(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].querySelector(".opd_a_reload_bar")?.checked == true){
                    column_auto_reload = true;
                }else{
                    column_auto_reload = false;
                }
                const column_setting_time = Number(document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].querySelector(".opd_a_reload_time_setting").value) * 1000;
                if(column_setting_time >= 1000){
                    
                    column_auto_reload_time = column_setting_time;
                }else{
                    column_auto_reload_time = 10000;
                }
            }
            settings_array["column_settings"].push({type:document.querySelectorAll("#opd_main_element div[opd_column_type]")[index].getAttribute("opd_column_type"), banner:banner_checked, top_visible:top_visible_checked, tw_view_mode:tw_view_type, hide_rt_tweet:column_hide_rt, column_save_path:column_open_path, column_save_title:column_page_title, column_pinned_path:column_pinned_save_path, auto_reload:column_auto_reload, auto_reload_time:column_auto_reload_time, column_width:column_width_value, sns_provider:column_sns_provider, account_session_name:column_session_name});
        }
        if(mode == "profile_out"){
            return settings_array;
        }else{
            const save_object = {name:"user_profile", profile:settings_array.column_settings};
            //profile_store.push(save_object);
            Object.assign(profile_store[profile_num], save_object);
            opd_system.opd_set_data_store('opd_profile_store', JSON.stringify(profile_store)).then(function () {
            });
        }
    }
    //ランダムID作成
    function create_random_id(){
        return Math.random().toString(32).substring(2);
    }
}
//設定初期化
function settings_init(){
    const profile_store_default = [{type:"main_bar_empty_column", banner:false, top_visible:true, tw_view_mode:"0", column_save_path:"", column_save_title:"", column_pinned_path:"", auto_reload:false, auto_reload_time:10000, column_width:null}, {type:"home", banner:true, top_visible:true, tw_view_mode:"0", column_save_path:"", column_save_title:"", column_pinned_path:"", auto_reload:false, auto_reload_time:10000, column_width:null}, {type:"notification", banner:false, top_visible:true, tw_view_mode:"0", column_save_path:"", auto_reload:false, auto_reload_time:10000, column_pinned_path:"", column_save_title:"", column_width:null}, {type:"explore", banner:false, top_visible:true, tw_view_mode:"0", exp_type:"", column_save_path:"/explore", column_save_title:"", column_pinned_path:"", auto_reload:false, auto_reload_time:10000, column_width:null}, {type:"empty_column", banner:false, top_visible:true, tw_view_mode:"0", column_save_path:"", column_save_title:"", column_pinned_path:"", auto_reload:false, auto_reload_time:10000, column_width:null}];
    const settings = {
        last_load_profile:0,
        //column_settings:[{type:"main_bar_empty_column", banner:false, top_visible:true, tw_view_mode:"0", column_save_path:"", column_pinned_path:"", column_width:null}, {type:"home", banner:true, top_visible:true, tw_view_mode:"0", column_save_path:"", column_pinned_path:"", column_width:null}, {type:"notification", banner:false, top_visible:true, tw_view_mode:"0", column_save_path:"", column_pinned_path:"", column_width:null}, {type:"explore", banner:false, top_visible:true, tw_view_mode:"0", exp_type:"", column_save_path:"/explore", column_pinned_path:"", column_width:null}, {type:"empty_column", banner:false, top_visible:true, tw_view_mode:"0", column_save_path:"", column_pinned_path:"", column_width:null}],
        version:opd_system.opd_version()
    };
    let profile = [{name:"default", profile: profile_store_default}];
    opd_system.opd_set_data_store('opd_profile_store', JSON.stringify(profile));
    opd_system.opd_set_data_store('opd_settings', JSON.stringify(settings))
    /*if(prototype_version){
        alert("初期設定構築が完了しました。\r\nようこそ！Open-Deck試作版へ！");
    }else{
        alert("初期設定構築が完了しました！\r\nようこそ！Open-Deckへ！");
    }*/
    //location.reload();
}
//アカウントセッション切り替え選択
async function electron_opd_select_session(column_provider, func){
    const account_session = await opd_system.opd_get_session_store();
    document.body.insertAdjacentHTML("afterbegin", `<div class="electron_opd_select_as_bg"><div class="electron_opd_select_as_wrap"><div class="electron_opd_select_as_content"><div>アカウントセッション選択</div><div>切り替えるアカウントセッションを選択してください</div><table><tbody id="opd_select_sessions"><tr><th class="session_content" opd_session="default">デフォルトセッション</th></tr></tbody></table><div class="electron_opd_select_as_confirm_btn"><input id="electron_opd_select_as_cancel_btn" type="button" value="キャンセル"></div></div></div></div>`);
    document.querySelector('.electron_opd_select_as_bg th[opd_session="default"]').addEventListener("click", async function(){
        if(await opd_system.opd_custom_dialog('セッション切り替え', `デフォルトセッションに切り替えますか？`)){
            document.querySelector(".electron_opd_select_as_bg").remove();
            func("default_session");
        }
    });
    switch(column_provider){
        case 'twitter':
            account_session['twitter'].forEach(sessions => {
                const randomid = random_string();
                document.getElementById("opd_select_sessions").insertAdjacentHTML("beforeend", `<tr><th class="session_content" opd_session="sessions_${randomid}">${sessions.session_name}</th></tr>`);
                document.querySelector(`.electron_opd_select_as_bg th[opd_session="sessions_${randomid}"]`).addEventListener("click", async function(){
                    if(await opd_system.opd_custom_dialog('セッション切り替え', `セッション「${sessions.session_name}」に切り替えますか？`)){
                        document.querySelector(".electron_opd_select_as_bg").remove();
                        func(sessions.system_session_id, sessions.session_name);
                    }
                });
            });
            break;
        case 'misskey':
            account_session['misskey'].forEach(sessions => {
                const randomid = random_string();
                document.getElementById("opd_select_sessions").insertAdjacentHTML("beforeend", `<tr><th class="session_content" opd_session="sessions_${randomid}">${sessions.session_name}</th></tr>`);
                document.querySelector(`.electron_opd_select_as_bg th[opd_session="sessions_${randomid}"]`).addEventListener("click", async function(){
                    if(await opd_system.opd_custom_dialog('セッション切り替え', `セッション「${sessions.session_name}」に切り替えますか？`)){
                        document.querySelector(".electron_opd_select_as_bg").remove();
                        func(sessions.system_session_id, sessions.session_name);
                    }
                });
            });
            break;
        case 'bluesky':
            account_session['bluesky'].forEach(sessions => {
                const randomid = random_string();
                document.getElementById("opd_select_sessions").insertAdjacentHTML("beforeend", `<tr><th class="session_content" opd_session="sessions_${randomid}">${sessions.session_name}</th></tr>`);
                document.querySelector(`.electron_opd_select_as_bg th[opd_session="sessions_${randomid}"]`).addEventListener("click", async function(){
                    if(await opd_system.opd_custom_dialog('セッション切り替え', `セッション「${sessions.session_name}」に切り替えますか？`)){
                        document.querySelector(".electron_opd_select_as_bg").remove();
                        func(sessions.system_session_id, sessions.session_name);
                    }
                });
            });
            break;
    }
    document.querySelector(".electron_opd_select_as_wrap #electron_opd_select_as_cancel_btn").addEventListener("click", function(){
        document.querySelector(".electron_opd_select_as_bg").remove();
    })
}
//prompt代替
function electron_opd_msg_box(type, title, message, min_value, default_setting_value, run_func){
    switch(type){
        case 'prompt':
            document.body.insertAdjacentHTML("afterbegin", `<div class="electron_opd_msgbox_bg"><div class="electron_opd_msgbox_wrap"><div class="electron_opd_msgbox_content"><div>${title}</div><div>${message}</div><input id="electron_msgbox_input_value" type="number" min=${min_value} value=${default_setting_value}><div class="electron_opd_msgbox_confirm_btn"><input id="electron_msgbox_ok_btn" type="button" value="OK"><input id="electron_msgbox_cancel_btn" type="button" value="キャンセル"></div></div></div></div>`);
            break;
        case 'alert':
            document.body.insertAdjacentHTML("afterbegin", `<div class="electron_opd_msgbox_bg"><div class="electron_opd_msgbox_wrap"><div class="electron_opd_msgbox_content"><div>${title}</div><div>${message}</div><div class="electron_opd_msgbox_confirm_btn"><input id="electron_msgbox_ok_btn" type="button" value="OK"><input id="electron_msgbox_cancel_btn" type="button" value="キャンセル"></div></div></div></div>`);
            break;
    }
    document.querySelector(".electron_opd_msgbox_wrap #electron_msgbox_ok_btn").addEventListener("click", function(){
        run_func(Number(document.querySelector(".electron_opd_msgbox_wrap #electron_msgbox_input_value").value))
        document.querySelector(".electron_opd_msgbox_bg").remove();
    })
    document.querySelector(".electron_opd_msgbox_wrap #electron_msgbox_cancel_btn").addEventListener("click", function(){
        document.querySelector(".electron_opd_msgbox_bg").remove();
    })
}