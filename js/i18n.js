/* FairwayPot — language + currency strings (EN · KO · JA · ZH-TW · VI).
 * EN is always the first-visit default; nothing here is rendered unless selected.
 */

export const LANGS = {
  en: { locale: 'en-US', currency: 'USD', label: 'English', htmlLang: 'en' },
  ko: { locale: 'ko-KR', currency: 'KRW', label: '한국어', htmlLang: 'ko' },
  ja: { locale: 'ja-JP', currency: 'JPY', label: '日本語', htmlLang: 'ja' },
  zh: { locale: 'zh-TW', currency: 'TWD', label: '中文', htmlLang: 'zh-Hant-TW' },
  vi: { locale: 'vi-VN', currency: 'VND', label: 'Tiếng Việt', htmlLang: 'vi' },
};
export const LANG_ORDER = ['en', 'ko', 'ja', 'zh', 'vi'];

export const CURRENCIES = {
  USD: { symbol: '$', digits: 2, base: 100, step: 50, label: 'USD $' },
  KRW: { symbol: '₩', digits: 0, base: 1000, step: 500, label: 'KRW ₩' },
  JPY: { symbol: '¥', digits: 0, base: 100, step: 50, label: 'JPY ¥' },
  TWD: { symbol: 'NT$', digits: 2, base: 3000, step: 1500, label: 'TWD NT$' },
  VND: { symbol: '₫', digits: 0, base: 20000, step: 5000, label: 'VND ₫' },
};
export const CURRENCY_ORDER = ['USD', 'KRW', 'JPY', 'TWD', 'VND'];

const EN = {
  tab_round: 'Round', tab_games: 'Side Games', tab_share: 'Share Card', tab_history: 'History & Pro',
  lang_label: 'Language', currency_label: 'Currency', settings: 'Settings', settings_title: 'Settings',
  theme: 'Theme', theme_light: 'Light', theme_dark: 'Dark', theme_system: 'System',
  handicap_scoring: 'Handicap scoring (net)', handicap_scoring_hint: 'Apply handicap strokes to games and badges.',
  reset_all: 'Reset all data', reset_confirm: 'Tap again to erase everything', close: 'Close', done: 'Done',

  holes_scored: 'Holes scored: {n}/18', players_btn: 'Players', new_round: 'New Round',
  hole_of: 'Hole {n} of 18', par: 'Par', par_aria: 'Par {n}', prev_hole: 'Previous hole', next_hole: 'Next hole',
  players_title: 'Players', player_name: 'Name', handicap: 'Handicap', hcp_short: 'HCP',
  remove_player: 'Remove', add_player: 'Add player', load_samples: 'Load 4 sample players',
  reset_scores: 'Clear all scores', players_hint: '2–4 players. Handicaps use the default stroke index.',
  strokes_received: '{n} stroke received',
  badge_ob: 'OB', badge_hazard: 'Hazard', badge_birdie: 'Birdie', badge_eagle: 'Eagle', badge_nearest: 'Nearest', badge_longest: 'Longest',
  score_minus: 'Decrease score', score_plus: 'Increase score', net_n: 'Net {n}',
  tap_hint: 'Tap + or − to enter scores. Side games settle on holes where every player has a score.',
  scorecard_title: 'Scorecard', col_player: 'Player', col_out: 'OUT', col_in: 'IN', col_total: 'TOT', col_net: 'NET',
  hole_by_hole: 'Hole-by-hole', par_row: 'Par', archived_toast: 'Round saved to History',
  live_net: 'Net play', live_gross: 'Gross play', new_player_name: 'Player {n}', pot_label: 'Pot',

  games_sub: "Everyone's winnings, auto-balanced to zero.",
  settlement_title: 'Settlement', transfers_title: 'Min Transfers', transfers_count: '{n} transfers',
  all_square: 'All square — no transfers needed.', no_scores_yet: 'Enter scores on the Round tab to see the settlement.',
  balanced: 'Balanced · net {v}', breakdown_title: 'By game', pot_line: 'Pot {v} → {winner}', pot_split: 'Pot {v} split {n} ways',
  game_stroke: 'Stroke Bet', game_stroke_desc: 'Every pair settles the difference in total strokes × stake.', per_stroke: 'Per stroke',
  game_skins: 'Skins', game_skins_desc: 'Lowest score wins the hole; ties carry over when enabled.', per_skin: 'Per skin', carryover: 'Carryover',
  game_ob: 'OB Penalty', game_ob_desc: 'Each OB adds the stake to the pot, or pays every other player.', per_ob: 'Per OB',
  game_hazard: 'Hazard Penalty', game_hazard_desc: 'Each hazard adds the stake to the pot, or pays every other player.', per_hazard: 'Per hazard',
  mode_pot: 'Pot', mode_pay: 'Pay each',
  game_birdie: 'Birdie Bonus', game_birdie_desc: 'Each other player pays the birdie maker.', per_birdie: 'Per birdie',
  game_eagle: 'Eagle Bonus', game_eagle_desc: 'Each other player pays the eagle maker.', per_eagle: 'Per eagle',
  game_double: 'Double-up', game_double_desc: "When a trigger happens, the next hole's skin is worth 2×.",
  trig_birdie: 'Birdie', trig_triple: 'Triple bogey+', trig_onion: 'Double par (onion)', trig_par3: 'Par 3 hole',
  game_nearest: 'Nearest to Pin', game_nearest_desc: 'Each other player pays the nearest-to-pin winner.',
  game_longest: 'Longest Drive', game_longest_desc: 'Each other player pays the longest-drive winner.', bonus: 'Bonus',
  pot_note: 'Pot goes to the lowest net total at the end of the round.',
  games_setup_title: 'Game rules & stakes', toggle_game: 'Enable {name}', decrease: 'Decrease', increase: 'Increase', stake_aria: 'Stake amount',

  share_title: 'Share the round', share_ratio_story: '9:16 Story', share_ratio_square: '1:1 Square',
  download_png: 'Download PNG', copy_text: 'Copy summary', copied: 'Copied to clipboard', png_done: 'PNG downloaded',
  share_empty: 'Enter scores on the Round tab to build your result card.',
  share_note: 'Leaderboard, score and final settle-up — with a FairwayPot watermark.',

  history_title: 'History', history_empty: 'No saved rounds yet. Tap New Round to archive the current one.',
  history_current: 'Current', history_load: 'Load', history_delete: 'Delete',
  history_players: '{n} players', history_holes: '{n}/18 holes', history_saved_note: 'Rounds are saved on this device only.',
  history_loaded: 'Loaded into the editor', history_deleted: 'Round deleted', history_leader: 'Leader',
  pro_title: 'FairwayPot Pro', pro_lifetime: 'Lifetime · {price}',
  pro_free: 'Free plan: 4 players · 18 holes · skins & stroke bet included.',
  pro_f1: 'Up to 8 players & team formats', pro_f2: 'Season leagues, stats & handicap tracking',
  pro_f3: 'Custom skins & side-game presets', pro_f4: 'Export CSV & no ads',
  pro_cta: 'Get Pro — {price}', pro_soon: 'Checkout opens soon — link not configured yet.', pro_note: 'One-time payment. No subscription.',
  privacy_note: 'All scores stay on this device. No account, no tracking.', ad_slot: 'Ad slot',

  card_title: 'ROUND RESULTS', card_settle: 'SETTLE UP', card_square: 'All square',
  card_footer: 'Golf scorecard & side-game settlement', card_net: 'Net', card_played: '{n} holes',
  text_title: 'FairwayPot — Round Summary', text_settle: 'Settle up', text_all_square: 'All square',
  toast_new_round: 'New round started', toast_samples: 'Sample players loaded', toast_scores_cleared: 'All scores cleared', toast_reset: 'All data erased',
};

const STRINGS = {
  en: EN,
  ko: {
    tab_round: '라운드', tab_games: '사이드 게임', tab_share: '공유 카드', tab_history: '기록 & Pro',
    lang_label: '언어', currency_label: '통화', settings: '설정', settings_title: '설정',
    theme: '테마', theme_light: '라이트', theme_dark: '다크', theme_system: '시스템',
    handicap_scoring: '핸디캡 적용 (넷)', handicap_scoring_hint: '핸디캡 타수를 내기와 배지에 반영합니다.',
    reset_all: '모든 데이터 초기화', reset_confirm: '한 번 더 누르면 모두 삭제됩니다', close: '닫기', done: '완료',

    holes_scored: '입력된 홀: {n}/18', players_btn: '플레이어', new_round: '새 라운드',
    hole_of: '{n}번 홀 / 18', par: '파', par_aria: '파 {n}', prev_hole: '이전 홀', next_hole: '다음 홀',
    players_title: '플레이어', player_name: '이름', handicap: '핸디캡', hcp_short: '핸디',
    remove_player: '삭제', add_player: '플레이어 추가', load_samples: '예시 플레이어 4명 불러오기',
    reset_scores: '모든 점수 지우기', players_hint: '플레이어는 2~4명. 핸디캡은 기본 스트로크 인덱스로 적용됩니다.',
    strokes_received: '타수 {n} 받음',
    badge_ob: 'OB', badge_hazard: '해저드', badge_birdie: '버디', badge_eagle: '이글', badge_nearest: '니어', badge_longest: '롱기',
    score_minus: '타수 줄이기', score_plus: '타수 늘리기', net_n: '넷 {n}',
    tap_hint: '+ 또는 − 로 타수를 입력하세요. 모든 플레이어가 입력한 홀만 내기에 반영됩니다.',
    scorecard_title: '스코어카드', col_player: '플레이어', col_out: 'OUT', col_in: 'IN', col_total: '합계', col_net: '넷',
    hole_by_hole: '홀별 점수', par_row: '파', archived_toast: '라운드가 기록에 저장되었습니다',
    live_net: '넷 플레이', live_gross: '그로스 플레이', new_player_name: '플레이어 {n}', pot_label: '포트',

    games_sub: '모인 내역을 0원이 되도록 자동 정산합니다.',
    settlement_title: '정산', transfers_title: '최소 이체', transfers_count: '이체 {n}회',
    all_square: '모두 0원 — 이체할 돈이 없습니다.', no_scores_yet: '라운드 탭에서 점수를 입력하면 정산이 표시됩니다.',
    balanced: '합계 검증 · {v}', breakdown_title: '게임별 상세', pot_line: '포트 {v} → {winner}', pot_split: '포트 {v} {n}명 분배',
    game_stroke: '타당 내기', game_stroke_desc: '모든 조합이 총 타수 차이 × 단가로 정산합니다.', per_stroke: '1타당',
    game_skins: '스킨스', game_skins_desc: '홀 최저타가 독식, 동타 시 이월(켜면)됩니다.', per_skin: '스킨당', carryover: '이월',
    game_ob: 'OB 벌금', game_ob_desc: 'OB마다 단가만큼 포트에 적립하거나 다른 플레이어에게 지급합니다.', per_ob: 'OB 1회당',
    game_hazard: '해저드 벌금', game_hazard_desc: '해저드마다 단가만큼 포트에 적립하거나 다른 플레이어에게 지급합니다.', per_hazard: '해저드 1회당',
    mode_pot: '포트', mode_pay: '상대 지급',
    game_birdie: '버디 축하금', game_birdie_desc: '다른 플레이어 모두가 버디 친 사람에게 지급합니다.', per_birdie: '버디당',
    game_eagle: '이글 축하금', game_eagle_desc: '다른 플레이어 모두가 이글 친 사람에게 지급합니다.', per_eagle: '이글당',
    game_double: '배판', game_double_desc: '아래 조건이 나오면 다음 홀 스킨이 2배가 됩니다.',
    trig_birdie: '버디', trig_triple: '트리플 이상', trig_onion: '양파 (더블파)', trig_par3: '파3 홀',
    game_nearest: '니어 (핀에 가장 가까이)', game_nearest_desc: '다른 플레이어 모두가 니어 우승자에게 지급합니다.',
    game_longest: '롱기 (가장 긴 티샷)', game_longest_desc: '다른 플레이어 모두가 롱기 우승자에게 지급합니다.', bonus: '보너스',
    pot_note: '포트는 라운드 종료 시 최저 타수(핸디캡 반영) 1위에게 돌아갑니다.',
    games_setup_title: '내기 규칙 · 단가', toggle_game: '{name} 사용', decrease: '줄이기', increase: '늘리기', stake_aria: '단가 금액',

    share_title: '라운드 결과 공유', share_ratio_story: '9:16 스토리', share_ratio_square: '1:1 정사각',
    download_png: 'PNG 다운로드', copy_text: '요약 복사', copied: '클립보드에 복사됨', png_done: 'PNG를 저장했습니다',
    share_empty: '라운드 탭에서 점수를 입력하면 결과 카드가 만들어집니다.',
    share_note: '순위·스코어·최종 정산이 FairwayPot 워터마크와 함께 담깁니다.',

    history_title: '기록', history_empty: '저장된 라운드가 없습니다. 새 라운드를 누르면 현재 라운드가 기록에 보관됩니다.',
    history_current: '진행 중', history_load: '불러오기', history_delete: '삭제',
    history_players: '{n}명', history_holes: '{n}/18홀', history_saved_note: '라운드는 이 기기에만 저장됩니다.',
    history_loaded: '에디터로 불러왔습니다', history_deleted: '라운드를 삭제했습니다', history_leader: '1위',
    pro_title: 'FairwayPot Pro', pro_lifetime: '평생권 · {price}',
    pro_free: '무료: 4인 · 18홀 · 스킨스·타당 내기 포함.',
    pro_f1: '최대 8인 플레이 & 팀전', pro_f2: '시즌 리그·통계·핸디캡 관리',
    pro_f3: '커스텀 스킨스·내기 프리셋', pro_f4: 'CSV 내보내기·광고 제거',
    pro_cta: 'Pro 구매 — {price}', pro_soon: '결제 링크 준비 중입니다.', pro_note: '1회 결제 · 구독 없음.',
    privacy_note: '모든 점수는 이 기기에만 저장됩니다. 계정·추적 없음.', ad_slot: '광고 영역',

    card_title: '라운드 결과', card_settle: '정산', card_square: '모두 0원',
    card_footer: '골프 스코어카드 · 내기 정산', card_net: '넷', card_played: '{n}홀',
    text_title: 'FairwayPot — 라운드 요약', text_settle: '정산', text_all_square: '모두 0원',
    toast_new_round: '새 라운드를 시작했습니다', toast_samples: '예시 플레이어를 불러왔습니다', toast_scores_cleared: '모든 점수를 지웠습니다', toast_reset: '모든 데이터를 삭제했습니다',
  },
  ja: {
    tab_round: 'ラウンド', tab_games: 'サイドゲーム', tab_share: 'シェアカード', tab_history: '履歴 & Pro',
    lang_label: '言語', currency_label: '通貨', settings: '設定', settings_title: '設定',
    theme: 'テーマ', theme_light: 'ライト', theme_dark: 'ダーク', theme_system: 'システム',
    handicap_scoring: 'ハンディ適用（ネット）', handicap_scoring_hint: 'ハンディ打数をゲームとバッジに反映します。',
    reset_all: '全データをリセット', reset_confirm: 'もう一度押すと全削除されます', close: '閉じる', done: '完了',

    holes_scored: '入力済みホール: {n}/18', players_btn: 'プレイヤー', new_round: '新しいラウンド',
    hole_of: 'ホール {n} / 18', par: 'パー', par_aria: 'パー {n}', prev_hole: '前のホール', next_hole: '次のホール',
    players_title: 'プレイヤー', player_name: '名前', handicap: 'ハンディ', hcp_short: 'HDCP',
    remove_player: '削除', add_player: 'プレイヤー追加', load_samples: 'サンプル4名を読み込む',
    reset_scores: '全スコアをクリア', players_hint: 'プレイヤーは2〜4名。ハンディは既定のストロークインデックスで適用されます。',
    strokes_received: 'ストローク {n} 受領',
    badge_ob: 'OB', badge_hazard: 'ハザード', badge_birdie: 'バーディー', badge_eagle: 'イーグル', badge_nearest: 'ニア', badge_longest: 'ロング',
    score_minus: 'スコアを減らす', score_plus: 'スコアを増やす', net_n: 'ネット {n}',
    tap_hint: '＋または−でスコアを入力。全員がスコアを入れたホールだけゲームに反映されます。',
    scorecard_title: 'スコアカード', col_player: 'プレイヤー', col_out: 'OUT', col_in: 'IN', col_total: '合計', col_net: 'ネット',
    hole_by_hole: 'ホール別スコア', par_row: 'パー', archived_toast: 'ラウンドを履歴に保存しました',
    live_net: 'ネットプレー', live_gross: 'グロスプレー', new_player_name: 'プレイヤー {n}', pot_label: 'ポット',

    games_sub: '全員の収支を自動でゼロに精算します。',
    settlement_title: '精算', transfers_title: '最小送金', transfers_count: '送金 {n}回',
    all_square: '全員同点 — 送金は不要です。', no_scores_yet: 'ラウンドタブでスコアを入力すると精算が表示されます。',
    balanced: '合計検証 · {v}', breakdown_title: 'ゲーム別内訳', pot_line: 'ポット {v} → {winner}', pot_split: 'ポット {v} を {n}人で分配',
    game_stroke: 'ストロークベット', game_stroke_desc: '全ペアが総ストローク差 × 単価で精算します。', per_stroke: '1打あたり',
    game_skins: 'スキンズ', game_skins_desc: 'ホール最低打が総取り、同打はキャリーオーバー（オン時）。', per_skin: 'スキンあたり', carryover: 'キャリーオーバー',
    game_ob: 'OBペナルティ', game_ob_desc: 'OBごとに単価をポットに積むか、他の全員に支払います。', per_ob: 'OB 1回あたり',
    game_hazard: 'ハザードペナルティ', game_hazard_desc: 'ハザードごとに単価をポットに積むか、他の全員に支払います。', per_hazard: 'ハザード1回あたり',
    mode_pot: 'ポット', mode_pay: '全員に支払う',
    game_birdie: 'バーディーボーナス', game_birdie_desc: '他の全員がバーディーを取った人に支払います。', per_birdie: 'バーディーあたり',
    game_eagle: 'イーグルボーナス', game_eagle_desc: '他の全員がイーグルを取った人に支払います。', per_eagle: 'イーグルあたり',
    game_double: 'ダブルアップ', game_double_desc: '条件が起きると次のホールのスキンが2倍になります。',
    trig_birdie: 'バーディー', trig_triple: 'トリプル以上', trig_onion: 'ダブルパー（玉ねぎ）', trig_par3: 'パー3ホール',
    game_nearest: 'ニアピン', game_nearest_desc: '他の全員がニアピン勝者に支払います。',
    game_longest: 'ロングドライブ', game_longest_desc: '他の全員がロングドライブ勝者に支払います。', bonus: 'ボーナス',
    pot_note: 'ポットはラウンド終了時に最低ネット打数の人へ。',
    games_setup_title: 'ゲームルール・単価', toggle_game: '{name} を有効に', decrease: '減らす', increase: '増やす', stake_aria: '単価金額',

    share_title: 'ラウンドをシェア', share_ratio_story: '9:16 ストーリー', share_ratio_square: '1:1 スクエア',
    download_png: 'PNGをダウンロード', copy_text: 'サマリーをコピー', copied: 'クリップボードにコピー', png_done: 'PNGを保存しました',
    share_empty: 'ラウンドでスコアを入力するとカードが作られます。',
    share_note: '順位・スコア・最終精算をFairwayPotの透かし入りで。',

    history_title: '履歴', history_empty: '保存されたラウンドはまだありません。「新しいラウンド」で現在のラウンドを履歴に保存します。',
    history_current: '進行中', history_load: '読み込む', history_delete: '削除',
    history_players: '{n}名', history_holes: '{n}/18ホール', history_saved_note: 'ラウンドはこの端末にのみ保存されます。',
    history_loaded: 'エディターに読み込みました', history_deleted: 'ラウンドを削除しました', history_leader: '首位',
    pro_title: 'FairwayPot Pro', pro_lifetime: '買い切り · {price}',
    pro_free: '無料：4人・18ホール・スキンズ・ストロークベット付き。',
    pro_f1: '最大8人・チーム戦', pro_f2: 'シーズンリーグ・統計・ハンディ管理',
    pro_f3: 'カスタムスキンズ・プリセット', pro_f4: 'CSV出力・広告なし',
    pro_cta: 'Pro を購入 — {price}', pro_soon: '決済リンクは準備中です。', pro_note: '買い切り・サブスクなし。',
    privacy_note: 'スコアはこの端末にのみ保存。アカウント不要・追跡なし。', ad_slot: '広告枠',

    card_title: 'ラウンド結果', card_settle: '精算', card_square: '全員同点',
    card_footer: 'ゴルフスコアカード・サイドゲーム精算', card_net: 'ネット', card_played: '{n}ホール',
    text_title: 'FairwayPot — ラウンドまとめ', text_settle: '精算', text_all_square: '全員同点',
    toast_new_round: '新しいラウンドを開始', toast_samples: 'サンプルを読み込みました', toast_scores_cleared: '全スコアをクリアしました', toast_reset: '全データを削除しました',
  },
  zh: {
    tab_round: '回合', tab_games: '副盤遊戲', tab_share: '分享卡片', tab_history: '紀錄 & Pro',
    lang_label: '語言', currency_label: '貨幣', settings: '設定', settings_title: '設定',
    theme: '主題', theme_light: '淺色', theme_dark: '深色', theme_system: '系統',
    handicap_scoring: '讓桿計分（淨桿）', handicap_scoring_hint: '將讓桿桿數計入遊戲與標記。',
    reset_all: '重設所有資料', reset_confirm: '再按一次即全部清除', close: '關閉', done: '完成',

    holes_scored: '已計分球洞：{n}/18', players_btn: '球員', new_round: '新的一輪',
    hole_of: '第 {n} 洞 / 18', par: '標準桿', par_aria: '標準桿 {n}', prev_hole: '上一洞', next_hole: '下一洞',
    players_title: '球員', player_name: '名稱', handicap: '讓桿', hcp_short: 'HCP',
    remove_player: '移除', add_player: '新增球員', load_samples: '載入 4 位範例球員',
    reset_scores: '清除所有分數', players_hint: '2–4 位球員。讓桿依預設難度指數分配。',
    strokes_received: '獲讓 {n} 桿',
    badge_ob: 'OB', badge_hazard: '障礙', badge_birdie: '小鳥', badge_eagle: '老鷹', badge_nearest: '最近旗', badge_longest: '最遠',
    score_minus: '減少桿數', score_plus: '增加桿數', net_n: '淨桿 {n}',
    tap_hint: '用 ＋ 或 − 輸入桿數。只有全員都輸入的球洞才計入遊戲結算。',
    scorecard_title: '計分卡', col_player: '球員', col_out: 'OUT', col_in: 'IN', col_total: '總計', col_net: '淨桿',
    hole_by_hole: '逐洞分數', par_row: '標準桿', archived_toast: '本輪已存入紀錄',
    live_net: '淨桿計分', live_gross: '總桿計分', new_player_name: '球員 {n}', pot_label: '獎池',

    games_sub: '自動將所有人的輸贏結算為零。',
    settlement_title: '結算', transfers_title: '最少轉帳', transfers_count: '轉帳 {n} 筆',
    all_square: '全部平手 — 無需轉帳。', no_scores_yet: '在回合頁輸入分數後即可看到結算。',
    balanced: '已驗證平衡 · {v}', breakdown_title: '各遊戲明細', pot_line: '獎池 {v} → {winner}', pot_split: '獎池 {v} 由 {n} 人均分',
    game_stroke: '桿差對賭', game_stroke_desc: '每一對球員依總桿數差 × 單價結算。', per_stroke: '每桿',
    game_skins: 'Skins 獨贏', game_skins_desc: '最低桿獨得該洞；同桿時依設定順延。', per_skin: '每洞獎金', carryover: '順延',
    game_ob: 'OB 罰金', game_ob_desc: '每次 OB 將單價投入獎池，或付給其他每位球員。', per_ob: '每次 OB',
    game_hazard: '障礙罰金', game_hazard_desc: '每次障礙將單價投入獎池，或付給其他每位球員。', per_hazard: '每次障礙',
    mode_pot: '獎池', mode_pay: '付給他人',
    game_birdie: '小鳥獎金', game_birdie_desc: '其他每位球員付給抓小鳥的人。', per_birdie: '每隻小鳥',
    game_eagle: '老鷹獎金', game_eagle_desc: '其他每位球員付給抓老鷹的人。', per_eagle: '每隻老鷹',
    game_double: '加倍', game_double_desc: '觸發條件時，下一洞獎金變為 2 倍。',
    trig_birdie: '小鳥', trig_triple: '三柏忌以上', trig_onion: '雙柏忌（洋蔥）', trig_par3: '三桿洞',
    game_nearest: '最近旗桿', game_nearest_desc: '其他每位球員付給最近旗桿者。',
    game_longest: '最遠開球', game_longest_desc: '其他每位球員付給最遠開球者。', bonus: '獎金',
    pot_note: '獎池於回合結束時頒給淨桿最低者。',
    games_setup_title: '遊戲規則與賭注', toggle_game: '啟用 {name}', decrease: '減少', increase: '增加', stake_aria: '金額',

    share_title: '分享本輪', share_ratio_story: '9:16 限時動態', share_ratio_square: '1:1 正方形',
    download_png: '下載 PNG', copy_text: '複製摘要', copied: '已複製到剪貼簿', png_done: '已下載 PNG',
    share_empty: '在回合頁輸入分數後即可產生卡片。',
    share_note: '排行榜、桿數與最終結算，附 FairwayPot 浮水印。',

    history_title: '紀錄', history_empty: '尚無已保存回合。按「新的一輪」會將本輪存入紀錄。',
    history_current: '進行中', history_load: '載入', history_delete: '刪除',
    history_players: '{n} 位球員', history_holes: '{n}/18 洞', history_saved_note: '回合只儲存在這台裝置。',
    history_loaded: '已載入編輯器', history_deleted: '已刪除回合', history_leader: '領先',
    pro_title: 'FairwayPot Pro', pro_lifetime: '終身版 · {price}',
    pro_free: '免費：4 人 · 18 洞 · 含 Skins 與桿差對賭。',
    pro_f1: '最多 8 人與團隊賽制', pro_f2: '賽季聯賽、統計與讓桿追蹤',
    pro_f3: '自訂 Skins 與副盤預設', pro_f4: '匯出 CSV · 無廣告',
    pro_cta: '取得 Pro — {price}', pro_soon: '付款連結準備中。', pro_note: '一次付款 · 無訂閱。',
    privacy_note: '所有分數只留在此裝置。無需帳號、不追蹤。', ad_slot: '廣告版位',

    card_title: '回合結果', card_settle: '結算', card_square: '全部平手',
    card_footer: '高爾夫計分卡 · 副盤結算', card_net: '淨桿', card_played: '{n} 洞',
    text_title: 'FairwayPot — 回合摘要', text_settle: '結算', text_all_square: '全部平手',
    toast_new_round: '已開始新的一輪', toast_samples: '已載入範例球員', toast_scores_cleared: '已清除所有分數', toast_reset: '已清除所有資料',
  },
  vi: {
    tab_round: 'Vòng đấu', tab_games: 'Cược phụ', tab_share: 'Thẻ chia sẻ', tab_history: 'Lịch sử & Pro',
    lang_label: 'Ngôn ngữ', currency_label: 'Tiền tệ', settings: 'Cài đặt', settings_title: 'Cài đặt',
    theme: 'Giao diện', theme_light: 'Sáng', theme_dark: 'Tối', theme_system: 'Hệ thống',
    handicap_scoring: 'Tính điểm chấp (net)', handicap_scoring_hint: 'Áp dụng điểm chấp vào cược và huy hiệu.',
    reset_all: 'Xóa toàn bộ dữ liệu', reset_confirm: 'Nhấn lần nữa để xóa tất cả', close: 'Đóng', done: 'Xong',

    holes_scored: 'Hố đã nhập: {n}/18', players_btn: 'Người chơi', new_round: 'Vòng mới',
    hole_of: 'Hố {n} / 18', par: 'Par', par_aria: 'Par {n}', prev_hole: 'Hố trước', next_hole: 'Hố sau',
    players_title: 'Người chơi', player_name: 'Tên', handicap: 'Điểm chấp', hcp_short: 'HCP',
    remove_player: 'Xóa', add_player: 'Thêm người chơi', load_samples: 'Tải 4 người chơi mẫu',
    reset_scores: 'Xóa toàn bộ điểm', players_hint: '2–4 người chơi. Điểm chấp dùng chỉ số khó mặc định.',
    strokes_received: 'Được chấp {n} gậy',
    badge_ob: 'OB', badge_hazard: 'Hazard', badge_birdie: 'Birdie', badge_eagle: 'Eagle', badge_nearest: 'Nearest', badge_longest: 'Longest',
    score_minus: 'Giảm gậy', score_plus: 'Tăng gậy', net_n: 'Net {n}',
    tap_hint: 'Nhấn + hoặc − để nhập điểm. Cược phụ chỉ tính các hố mà mọi người đều có điểm.',
    scorecard_title: 'Bảng điểm', col_player: 'Người chơi', col_out: 'OUT', col_in: 'IN', col_total: 'Tổng', col_net: 'NET',
    hole_by_hole: 'Từng hố', par_row: 'Par', archived_toast: 'Đã lưu vòng vào lịch sử',
    live_net: 'Chơi net', live_gross: 'Chơi gross', new_player_name: 'Người chơi {n}', pot_label: 'Hũ',

    games_sub: 'Tự động cân bằng thắng thua về 0.',
    settlement_title: 'Quyết toán', transfers_title: 'Chuyển khoản tối thiểu', transfers_count: '{n} giao dịch',
    all_square: 'Hòa — không cần chuyển khoản.', no_scores_yet: 'Nhập điểm ở tab Vòng đấu để xem quyết toán.',
    balanced: 'Đã cân bằng · {v}', breakdown_title: 'Chi tiết theo cược', pot_line: 'Hũ {v} → {winner}', pot_split: 'Chia hũ {v} cho {n} người',
    game_stroke: 'Cược theo gậy', game_stroke_desc: 'Mọi cặp thanh toán chênh lệch tổng gậy × đơn giá.', per_stroke: 'Mỗi gậy',
    game_skins: 'Skins', game_skins_desc: 'Điểm thấp nhất thắng hố; hòa thì dồn sang hố sau.', per_skin: 'Mỗi skin', carryover: 'Dồn hố sau',
    game_ob: 'Phạt OB', game_ob_desc: 'Mỗi lần OB cộng đơn giá vào hũ hoặc trả cho những người khác.', per_ob: 'Mỗi lần OB',
    game_hazard: 'Phạt Hazard', game_hazard_desc: 'Mỗi lần hazard cộng đơn giá vào hũ hoặc trả cho những người khác.', per_hazard: 'Mỗi lần hazard',
    mode_pot: 'Hũ', mode_pay: 'Trả mỗi người',
    game_birdie: 'Thưởng Birdie', game_birdie_desc: 'Những người khác trả cho người ghi birdie.', per_birdie: 'Mỗi birdie',
    game_eagle: 'Thưởng Eagle', game_eagle_desc: 'Những người khác trả cho người ghi eagle.', per_eagle: 'Mỗi eagle',
    game_double: 'Nhân đôi', game_double_desc: 'Khi xảy ra điều kiện, skin hố sau nhân đôi.',
    trig_birdie: 'Birdie', trig_triple: 'Triple bogey trở lên', trig_onion: 'Double par (hành tây)', trig_par3: 'Hố par 3',
    game_nearest: 'Nearest (gần cờ)', game_nearest_desc: 'Những người khác trả cho người gần cờ nhất.',
    game_longest: 'Longest (xa nhất)', game_longest_desc: 'Những người khác trả cho người đánh xa nhất.', bonus: 'Thưởng',
    pot_note: 'Hũ được trao cho người có điểm net thấp nhất khi kết thúc.',
    games_setup_title: 'Luật chơi & mức cược', toggle_game: 'Bật {name}', decrease: 'Giảm', increase: 'Tăng', stake_aria: 'Mức cược',

    share_title: 'Chia sẻ vòng đấu', share_ratio_story: '9:16 Story', share_ratio_square: '1:1 Vuông',
    download_png: 'Tải PNG', copy_text: 'Sao chép tóm tắt', copied: 'Đã sao chép', png_done: 'Đã tải PNG',
    share_empty: 'Nhập điểm ở tab Vòng đấu để tạo thẻ kết quả.',
    share_note: 'Bảng xếp hạng, điểm và quyết toán cuối — có hình mờ FairwayPot.',

    history_title: 'Lịch sử', history_empty: 'Chưa có vòng nào được lưu. Nhấn Vòng mới để lưu vòng hiện tại.',
    history_current: 'Đang chơi', history_load: 'Tải lại', history_delete: 'Xóa',
    history_players: '{n} người', history_holes: '{n}/18 hố', history_saved_note: 'Các vòng chỉ được lưu trên thiết bị này.',
    history_loaded: 'Đã tải vào trình chỉnh sửa', history_deleted: 'Đã xóa vòng', history_leader: 'Dẫn đầu',
    pro_title: 'FairwayPot Pro', pro_lifetime: 'Trọn đời · {price}',
    pro_free: 'Miễn phí: 4 người · 18 hố · gồm Skins & cược theo gậy.',
    pro_f1: 'Tối đa 8 người & đấu đội', pro_f2: 'Giải mùa, thống kê & theo dõi điểm chấp',
    pro_f3: 'Tùy chỉnh skins & bộ cược phụ', pro_f4: 'Xuất CSV & không quảng cáo',
    pro_cta: 'Mua Pro — {price}', pro_soon: 'Liên kết thanh toán sẽ sớm mở.', pro_note: 'Thanh toán một lần. Không đăng ký định kỳ.',
    privacy_note: 'Mọi điểm số chỉ lưu trên thiết bị này. Không tài khoản, không theo dõi.', ad_slot: 'Vị trí quảng cáo',

    card_title: 'KẾT QUẢ VÒNG ĐẤU', card_settle: 'QUYẾT TOÁN', card_square: 'Hòa',
    card_footer: 'Bảng điểm golf & quyết toán cược phụ', card_net: 'Net', card_played: '{n} hố',
    text_title: 'FairwayPot — Tóm tắt vòng đấu', text_settle: 'Quyết toán', text_all_square: 'Hòa',
    toast_new_round: 'Đã bắt đầu vòng mới', toast_samples: 'Đã tải người chơi mẫu', toast_scores_cleared: 'Đã xóa toàn bộ điểm', toast_reset: 'Đã xóa toàn bộ dữ liệu',
  },
};

let curLang = 'en';

export function setLang(lang) { curLang = STRINGS[lang] ? lang : 'en'; }
export function getLang() { return curLang; }
export function locale() { return LANGS[curLang].locale; }

/** Translate a key with {var} interpolation. Falls back to English, then the key itself. */
export function t(key, vars) {
  let s = STRINGS[curLang][key];
  if (s == null) s = EN[key];
  if (s == null) return key;
  if (vars) {
    for (const k of Object.keys(vars)) s = s.replaceAll('{' + k + '}', String(vars[k]));
  }
  return s;
}

/** Format an integer minor-unit amount, e.g. 1250 USD -> "$12.50", 12000 KRW -> "₩12,000". */
export function fmtMoney(minor, currency, opts = {}) {
  const c = CURRENCIES[currency] || CURRENCIES.USD;
  const neg = minor < 0;
  const abs = Math.abs(minor);
  const major = abs / Math.pow(10, c.digits);
  const nf = new Intl.NumberFormat(locale(), { minimumFractionDigits: 0, maximumFractionDigits: c.digits });
  const num = nf.format(major);
  const sign = neg ? '−' : (opts.plus && minor > 0 ? '+' : '');
  return sign + c.symbol + num;
}

/** Convert a major-unit number (user input) to integer minor units. */
export function toMinor(major, currency) {
  const c = CURRENCIES[currency] || CURRENCIES.USD;
  return Math.max(0, Math.round(Number(major) * Math.pow(10, c.digits)));
}
export function toMajor(minor, currency) {
  const c = CURRENCIES[currency] || CURRENCIES.USD;
  return minor / Math.pow(10, c.digits);
}

/** "+4", "−1", "E" — score relative to par. */
export function toParText(v) {
  if (v === 0) return 'E';
  return v > 0 ? '+' + v : '−' + Math.abs(v);
}

/** Localized short date from an ISO yyyy-mm-dd string. */
export function fmtDate(iso, opts) {
  const d = new Date((iso || '').slice(0, 10) + 'T12:00:00');
  if (isNaN(d)) return '';
  try {
    return new Intl.DateTimeFormat(locale(), opts || { month: 'short', day: 'numeric', year: 'numeric' }).format(d);
  } catch (e) {
    return (iso || '').slice(0, 10);
  }
}
