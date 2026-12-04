/**
 * Football Tycoon Monopoly — Bilingual Localization (Indonesian 'id' & English 'en')
 * Persisted in localStorage without resetting active matches.
 */

const LANG_STORAGE_KEY = 'football_tycoon_lang_v1';

let currentLang = (() => {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' || saved === 'id' ? saved : 'id';
  } catch {
    return 'id';
  }
})();

const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  const next = lang === 'en' ? 'en' : 'id';
  if (next === currentLang) return;
  currentLang = next;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // ignore storage quota errors
  }
  listeners.forEach((fn) => fn(currentLang));
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const DICT = {
  id: {
    // Lobby
    'lobby.badge': 'EDISI IMPERIUM STADION • PASS-AND-PLAY + AI',
    'lobby.subtitle': 'Akuisisi klub top Indonesia & Eropa, bangun fasilitas hingga Mega Stadion, menangkan lelang transfer, dan hadapi keputusan VAR.',
    'lobby.hof': '🏆 Papan Juara',
    'lobby.apiChecking': 'Memeriksa API...',
    'lobby.apiMysql': 'MySQL PDO Terhubung',
    'lobby.apiLocal': 'Mode Lokal (Siap Vercel)',
    'lobby.lineupTitle': 'Ruang Ganti Manajer',
    'lobby.lineupSub': 'Pilih 2 hingga 4 pemilik klub (Manusia Lokal atau AI Bot)',
    'lobby.managersCount': '{n} Manajer',
    'lobby.slotLabel': 'Manajer #{n}',
    'lobby.managerPlaceholder': 'Nama Manajer',
    'lobby.typeHuman': 'Manusia (Lokal)',
    'lobby.typeBot': 'AI Bot',
    'lobby.diffNormal': 'AI Normal',
    'lobby.diffJago': 'AI Agak Jago',
    'lobby.rulesTitle': 'Aturan Kompetisi',
    'lobby.rulesSub': 'Atur ekonomi pertandingan & fitur mini-game',
    'lobby.matchTitleLabel': 'Nama Kompetisi',
    'lobby.defaultMatchName': 'Piala Tycoon Eropa & Nusantara',
    'lobby.budgetLabel': 'Modal Awal Transfer',
    'lobby.budget1200': '€1,200M (Anggaran Ketat FFP)',
    'lobby.budget1500': '€1,500M (Klasik Resmi)',
    'lobby.budget2000': '€2,000M (Sultan Tycoon)',
    'lobby.jackpotTitle': 'Pot Jackpot Pra-Musim',
    'lobby.jackpotSub': 'Pajak & denda terkumpul di petak 20 (Tur Pra-Musim)',
    'lobby.penaltyTitle': 'Mini-Game Adu Penalti',
    'lobby.penaltySub': 'Tantangan tendangan penalti interaktif di Tur & Kartu Aksi',
    'lobby.curtainTitle': 'Tirai Privasi Pass-Device',
    'lobby.curtainSub': 'Tampilkan layar serah-terima antar giliran pemain lokal',
    'lobby.soundTitle': 'Efek Audio Stadion',
    'lobby.soundSub': 'Sintesis peluit wasit, bunyi VAR & kocokan dadu',
    'lobby.startBtn': '⚽ MULAI PERTANDINGAN',
    'lobby.resumeTitle': 'Lanjutkan Laga Tersimpan',
    'lobby.resumeSub': 'Tersinkron ke MySQL & Cadangan Browser',
    'lobby.refreshBtn': 'Segarkan',
    'lobby.noSaved': 'Belum ada laga tersimpan. Mulai pertandingan baru!',
    'lobby.resumeBtn': 'Lanjutkan',
    'lobby.turnLabel': 'Giliran {n}',

    // Game HUD & Controls
    'hud.code': 'Kode:',
    'hud.turn': 'Giliran',
    'hud.tickerTag': 'LIVE SKY-TYCOON',
    'hud.tickerWelcome': 'Selamat datang di Football Tycoon Monopoly! Lempar dadu untuk memulai imperium sepak bolamu.',
    'hud.breaking': 'TERKINI:',
    'hud.sfxOn': '🔊 SFX Aktif',
    'hud.sfxOff': '🔇 SFX Mati',
    'hud.hofShort': '🏆 Juara',
    'hud.save': '💾 Simpan',
    'hud.lobby': 'Lobi',
    'hud.directors': 'Pemilik Klub',
    'hud.controls': 'Kontrol Touchline',
    'hud.rollDice': '🎲 Lempar Dadu Laga',
    'hud.payBail': 'Bayar Denda €50M',
    'hud.useAppeal': 'Pakai Kartu Banding',
    'hud.portfolio': '🏟 Portofolio',
    'hud.trade': '🤝 Bursa Transfer',
    'hud.endTurn': 'Akhiri Giliran ➡',
    'hud.scoutTitle': 'Pemandu Bakat & Akta',
    'hud.clickAnyTile': 'Klik petak mana saja',
    'hud.scoutEmpty': 'Klik klub, stadion ikonik, atau aset komersial di papan untuk melihat Sertifikat Kepemilikan dan tabel sewa.',
    'hud.commentaryTitle': 'Komentar Laga',
    'hud.liveBadge': 'LANGSUNG',

    // Phases
    'phase.awaiting_roll': 'Siap Lempar Dadu',
    'phase.rolling': 'Melempar Dadu...',
    'phase.moving': 'Skuad Bergerak...',
    'phase.awaiting_buy_decision': 'Keputusan Transfer',
    'phase.in_auction': 'Lelang Berlangsung',
    'phase.in_penalty': 'Adu Penalti',
    'phase.awaiting_end_turn': 'Fase Manajemen',
    'phase.finished': 'Peluit Panjang!',

    // Center Pitch
    'center.potLabel': 'POT PRA-MUSIM',
    'center.off': 'MATI',
    'center.kicker': 'IMPERIUM SEPAK BOLA',
    'center.deckCommunity': 'RUANG GANTI',
    'center.deckChance': 'BULETIN VAR',
    'center.readyDice': 'Siap Kick-Off',
    'center.rollingDice': 'Mengocok...',
    'center.doubles': 'KEMBAR!',
    'center.fullTime': 'PELUIT PANJANG! {winner} dinobatkan sebagai Juara Football Tycoon!',
    'center.buyPrompt': '{player} mendarat di {tile} (€{price}M). Akuisisi klub ini atau kirim ke lelang?',
    'center.btnBuy': 'Beli €{price}M',
    'center.btnAuction': 'Tolak & Lelang',
    'center.botThinking': '{player} ({diff} AI) sedang menganalisis pasar transfer...',
    'center.jailedPrompt': '{player} terkena Skorsing Kartu Merah! Bayar €50M, pakai Banding, atau lempar angka kembar.',
    'center.rollPrompt': 'Giliran {player} — Lempar Dadu Laga untuk melangkah!',
    'center.managePrompt': '{player}: Tingkatkan fasilitas klub, ajukan transfer, atau klik Akhiri Giliran.',
    'center.defaultPrompt': 'Klik petak mana saja di papan untuk melihat Sertifikat Kepemilikan Klub resmi.',

    // Player Card & Badges
    'player.roleHuman': 'MANUSIA',
    'player.roleBot': 'BOT • {diff}',
    'player.net': 'Aset: €{n}M',
    'player.clubs': 'Klub: {n}',
    'player.tile': 'Petak #{n}',
    'player.redCard': 'SKORSING ({n}/3)',
    'player.appeal': 'Banding x{n}',
    'player.bankrupt': 'BANGKRUT',
    'board.mortgaged': 'DIGADAI',
    'board.derbyBadge': 'DERBY +25%',
    'board.megaBadge': '★5 MEGA',
    'board.rentBadge': 'SEWA €{amt}M',
    'board.rentUtilBadge': 'SEWA {mult}x🎲',

    // Certificate & Portfolio
    'cert.modalTitle': 'Sertifikat Kepemilikan Klub',
    'cert.backPortfolio': '← Portofolio',
    'cert.ownedBy': 'Milik: {name}',
    'cert.unowned': 'Belum Dimiliki',
    'cert.price': 'Harga',
    'cert.mortgage': 'Nilai Gadai',
    'cert.upgrade': 'Biaya Upgrade',
    'cert.btnUpgrade': '+ Upgrade (€{cost}M)',
    'cert.btnSellUpgrade': 'Jual Upgrade',
    'cert.btnUnmortgage': 'Tebus Gadai (€{cost}M)',
    'cert.btnMortgage': 'Gadaikan (+€{val}M)',
    'cert.derbyActive': '🔥 BONUS DERBY +25% AKTIF (2+ Klub Liga Sama)',
    'cert.stadiumRentRow': 'Jika memiliki {n} Stadion Ikonik',
    'cert.util1Row': '1 Aset Komersial Dimiliki',
    'cert.util2Row': '2 Aset Komersial Dimiliki',
    'cert.util4x': '4x Angka Dadu',
    'cert.util10x': '10x Angka Dadu',
    'cert.portfolioTitle': 'Portofolio Klub {name}',
    'cert.liquidCash': 'Kas Tunai: €{cash}M',
    'cert.noAssets': 'Kamu belum memiliki klub atau stadion apa pun.',
    'cert.manageDeed': 'Kelola Akta',

    // Auction, Trade, Event, Penalty, Curtain, HoF, Victory
    'auction.kicker': 'LELANG TRANSFER LANGSUNG',
    'auction.listPrice': 'Harga Dasar €{price}M',
    'auction.highBid': 'Tawaran Tertinggi oleh {name}',
    'auction.openingBid': 'Penawaran Pembuka',
    'auction.turnToAct': 'Giliran menawar: {name} (€{cash}M)',
    'auction.bidBtn': 'Tawar €{amt}M',
    'auction.foldBtn': 'Mundur',
    'auction.botEval': '{name} ({diff} AI) sedang mengevaluasi nilai tawaran...',

    'trade.title': '🤝 Negosiasi Bursa Transfer',
    'trade.offers': '{name} Menawarkan (maks €{cash}M)',
    'trade.sends': '{name} Mengirim (maks €{cash}M)',
    'trade.cashLabel': 'Uang Tunai (€M)',
    'trade.noAssets': 'Tidak ada klub yang bisa ditukar (jual upgrade dahulu).',
    'trade.submitBtn': 'Ajukan Kesepakatan Transfer',

    'event.chanceKicker': 'BULETIN VAR & FIFA',
    'event.communityKicker': 'RUANG GANTI & SPONSOR',
    'event.checkingVar': 'MEMERIKSA VAR...',
    'event.confirmBtn': 'Konfirmasi Keputusan ({name})',
    'event.botTimer': 'Otomatis lanjut dalam 2.2 dtk...',

    'penalty.title': 'Adu Penalti',
    'penalty.prize': 'Hadiah: €{amt}M',
    'penalty.subtitle': '{name} maju ke titik putih! Pilih sudut gawang untuk menaklukkan kiper.',
    'penalty.prompt': 'Pilih arah tendanganmu',
    'penalty.goal': 'GOL! Eksekusi berkelas menembus gawang (+€{amt}M)!',
    'penalty.saved': 'DITEPIS! Kiper berhasil membaca arah ke {zone}!',
    'penalty.zone.top-left': 'Kiri Atas',
    'penalty.zone.top-center': 'Tengah Atas',
    'penalty.zone.top-right': 'Kanan Atas',
    'penalty.zone.bottom-left': 'Kiri Bawah',
    'penalty.zone.bottom-right': 'Kanan Bawah',

    'curtain.kicker': 'SERAH-TERIMA PERANGKAT (PASS-AND-PLAY)',
    'curtain.turn': 'Giliran {name}',
    'curtain.subtitle': 'Serahkan perangkat kepada {name} (€{cash}M) sebelum memulai giliran.',
    'curtain.ready': 'Saya Siap — Mulai Giliran',

    'hof.title': '🏆 Hall of Fame Manajer',
    'hof.mysql': 'Peringkat Live MySQL',
    'hof.local': 'Peringkat Lokal',
    'hof.empty': 'Belum ada juara tercatat. Selesaikan laga untuk merebut peringkat #1!',
    'hof.colRank': '#',
    'hof.colManager': 'Manajer',
    'hof.colDiff': 'Mode',
    'hof.colClubs': 'Klub',
    'hof.colTurns': 'Giliran',
    'hof.colWealth': 'Total Kekayaan',

    'victory.kicker': 'JUARA EROPA & NUSANTARA',
    'victory.subtitle': '{reason} dalam {turns} giliran',
    'victory.netWorth': 'Kekayaan Bersih',
    'victory.clubsOwned': 'Klub Dimiliki',
    'victory.penaltiesWon': 'Penalti Gol',
    'victory.backLobby': 'Kembali ke Ruang Ganti',

    // Tokens
    'token.trophy': 'Trofi Juara',
    'token.boot': 'Sepatu Emas',
    'token.ball': 'Bola Laga',
    'token.board': 'Papan Taktik',
    'token.whistle': 'Peluit Wasit',
    'token.crown': 'Mahkota Klub',

    // Dynamic Log Messages
    'log.matchKickoff': 'Laga "{name}" dimulai dengan {count} manajer!',
    'log.rolled': '{name} melempar {d1} + {d2} = {total}{doubles}.',
    'log.doublesTag': ' (KEMBAR!)',
    'log.doublesEscape': '{name} mendapat angka KEMBAR dan bebas dari Skorsing Kartu Merah!',
    'log.jailExpired': 'Masa skorsing ke-3 {name} habis — wajib bayar denda €{amt}M!',
    'log.jailStay': '{name} tetap di Ruang Skorsing ({turns}/3).',
    'log.threeDoubles': '{name} melempar angka kembar 3x berturut-turut! Masuk Ruang Skorsing!',
    'log.passGo': '{name} melewati MULAI (GO) dan menerima €{amt}M hak siar!',
    'log.paidTax': '{name} membayar €{amt}M untuk {tile}.',
    'log.varRedCard': '{name} terkena KARTU MERAH langsung dari VAR! Diskors ke petak 10.',
    'log.claimedPot': '{name} memborong Pot Jackpot Pra-Musim sebesar €{amt}M!',
    'log.bought': '{name} mengakuisisi {tile} seharga €{amt}M!',
    'log.declinedAuction': '{name} melewatkan {tile} — membuka lelang transfer langsung!',
    'log.paidRent': '{name} bertandang ke {tile} milik {owner} dan membayar €{amt}M.',
    'log.mortgagedVisit': '{tile} sedang digadai — bebas biaya sewa pertandingan.',
    'log.bonusRoll': '{name} melempar angka kembar dan mendapat giliran lempar tambahan!',
    'log.upgraded': '{name} meningkatkan {tile} ke {tier} (-€{cost}M).',
    'log.downgraded': '{name} menjual fasilitas di {tile} (+€{refund}M).',
    'log.mortgaged': '{name} menggadaikan {tile} seharga €{amt}M.',
    'log.unmortgaged': '{name} menebus gadai {tile} (-€{cost}M).',
    'log.bailPaid': '{name} membayar denda €{amt}M dan bebas dari skorsing.',
    'log.appealUsed': '{name} memakai Kartu Banding FIFA untuk menghapus Kartu Merah!',
    'log.auctionBid': 'Lelang: {name} menawar €{amt}M untuk {tile}.',
    'log.auctionSold': 'TERJUAL! {name} memenangkan lelang {tile} seharga €{amt}M!',
    'log.auctionNoBids': 'Lelang ditutup tanpa penawar — {tile} tetap di daftar transfer.',
    'log.penaltyGoal': 'GOL! {name} sukses mengeksekusi Adu Penalti (+€{amt}M)!',
    'log.penaltySaved': 'DITEPIS! Tendangan penalti {name} digagalkan kiper.',
    'log.bankrupt': 'PAILIT! {name} bangkrut ({reason}) dan tersingkir dari liga!',
    'log.champion': 'JUARA DINOBATKAN! {name} menjuarai {match} ({reason})!',
    'log.tradeDone': 'TRANSFER SELESAI: {from} & {to} menukar {c1} vs {c2} klub!',
    'log.savedMysql': 'Laga {code} tersimpan ke MySQL.',
    'log.savedLocal': 'Laga {code} tersimpan secara lokal.',
    'log.resumed': 'Melanjutkan laga {code}',

    // Toast / Validation messages
    'msg.needUpgradeCash': 'Butuh €{cost}M untuk upgrade.',
    'msg.noCashBuy': 'Anggaran transfer tidak mencukupi!',
    'msg.noCashBid': 'Dana tidak cukup untuk tawaran itu!',
    'msg.bidTooLow': 'Tawaran harus lebih tinggi dari penawaran saat ini.',
    'msg.notFoundMatch': 'Laga tersimpan tidak ditemukan.',
    'msg.tradeInvalid': 'Partner transfer tidak valid.',
    'msg.tradeNoCash': 'Uang tunai tidak cukup untuk transaksi ini.',
    'msg.tradeSellUpgrades': 'Jual semua upgrade di {tile} sebelum menukarnya.',
    'msg.tradeSigned': 'Kesepakatan transfer resmi ditandatangani!',
    'msg.tradeAccepted': '{name} menyetujui kesepakatan transfer!',
    'msg.tradeRejected': '{name} menolak tawaran (nilai aset €{out}M vs tawaran €{in}M).',
    'msg.tradeLowCash': '{name} butuh likuiditas kas lebih tinggi.',
  },

  en: {
    'lobby.badge': 'STADIUM EMPIRE EDITION • PASS-AND-PLAY + AI',
    'lobby.subtitle': 'Acquire iconic Indonesian & European clubs, build complexes & Mega Stadiums, outbid rival directors, and survive VAR rulings.',
    'lobby.hof': '🏆 Hall of Fame',
    'lobby.apiChecking': 'Checking API...',
    'lobby.apiMysql': 'MySQL PDO Connected',
    'lobby.apiLocal': 'Local Mode (Vercel Ready)',
    'lobby.lineupTitle': 'Locker Room Lineup',
    'lobby.lineupSub': 'Select 2 to 4 club owners (Local Humans or AI Bots)',
    'lobby.managersCount': '{n} Managers',
    'lobby.slotLabel': 'Manager #{n}',
    'lobby.managerPlaceholder': 'Manager Name',
    'lobby.typeHuman': 'Human (Local)',
    'lobby.typeBot': 'AI Bot',
    'lobby.diffNormal': 'Normal AI',
    'lobby.diffJago': 'Agak Jago AI',
    'lobby.rulesTitle': 'Competition Rules',
    'lobby.rulesSub': 'Tune your matchday economy & mini-games',
    'lobby.matchTitleLabel': 'Competition Title',
    'lobby.defaultMatchName': 'Champions Tycoon Cup',
    'lobby.budgetLabel': 'Starting Transfer Budget',
    'lobby.budget1200': '€1,200M (Tight FFP Budget)',
    'lobby.budget1500': '€1,500M (Official Classic)',
    'lobby.budget2000': '€2,000M (Tycoon Boost)',
    'lobby.jackpotTitle': 'Pre-Season Jackpot Pot',
    'lobby.jackpotSub': 'Taxes & fines accumulate on tile 20 (Pre-Season Tour)',
    'lobby.penaltyTitle': 'Penalty Shootout Mini-Game',
    'lobby.penaltySub': 'Interactive spot-kick shootout on Tour & Event cards',
    'lobby.curtainTitle': 'Pass-Device Privacy Curtain',
    'lobby.curtainSub': 'Show handoff screen between local human turns',
    'lobby.soundTitle': 'Stadium Audio FX',
    'lobby.soundSub': 'Synthesized referee whistle, VAR beep & dice rattle',
    'lobby.startBtn': '⚽ KICK OFF MATCH',
    'lobby.resumeTitle': 'Resume Saved Fixture',
    'lobby.resumeSub': 'Synced with MySQL & Local Backup',
    'lobby.refreshBtn': 'Refresh',
    'lobby.noSaved': 'No saved fixtures found yet. Start a new match!',
    'lobby.resumeBtn': 'Resume',
    'lobby.turnLabel': 'Turn {n}',

    'hud.code': 'Code:',
    'hud.turn': 'Turn',
    'hud.tickerTag': 'LIVE SKY-TYCOON',
    'hud.tickerWelcome': 'Welcome to Football Tycoon Monopoly! Roll the dice to kick off your football empire.',
    'hud.breaking': 'BREAKING:',
    'hud.sfxOn': '🔊 SFX On',
    'hud.sfxOff': '🔇 SFX Off',
    'hud.hofShort': '🏆 HoF',
    'hud.save': '💾 Save',
    'hud.lobby': 'Lobby',
    'hud.directors': 'Club Directors',
    'hud.controls': 'Touchline Controls',
    'hud.rollDice': '🎲 Roll Match Dice',
    'hud.payBail': 'Pay €50M Fine',
    'hud.useAppeal': 'Use FIFA Appeal',
    'hud.portfolio': '🏟 Portfolio',
    'hud.trade': '🤝 Transfer Trade',
    'hud.endTurn': 'End Turn ➡',
    'hud.scoutTitle': 'Club Scout & Deed',
    'hud.clickAnyTile': 'Click any tile',
    'hud.scoutEmpty': 'Click any club, iconic stadium, or commercial asset on the board to preview its Ownership Certificate and rent table.',
    'hud.commentaryTitle': 'Match Commentary',
    'hud.liveBadge': 'LIVE',

    'phase.awaiting_roll': 'Ready to Roll',
    'phase.rolling': 'Rolling Dice...',
    'phase.moving': 'Moving Squad...',
    'phase.awaiting_buy_decision': 'Transfer Decision',
    'phase.in_auction': 'Live Auction',
    'phase.in_penalty': 'Penalty Shootout',
    'phase.awaiting_end_turn': 'Management Phase',
    'phase.finished': 'Full Time!',

    'center.potLabel': 'PRE-SEASON POT',
    'center.off': 'OFF',
    'center.kicker': 'FOOTBALL EMPIRE',
    'center.deckCommunity': 'DRESSING ROOM',
    'center.deckChance': 'VAR BULLETIN',
    'center.readyDice': 'Ready for Kick-Off',
    'center.rollingDice': 'Rolling...',
    'center.doubles': 'DOUBLES!',
    'center.fullTime': 'FULL TIME! {winner} is crowned Football Tycoon Champion!',
    'center.buyPrompt': '{player} landed on unowned {tile} (€{price}M). Acquire this club or send it to auction?',
    'center.btnBuy': 'Buy for €{price}M',
    'center.btnAuction': 'Decline & Auction',
    'center.botThinking': '{player} ({diff} AI) is analyzing the transfer market...',
    'center.jailedPrompt': '{player} is in the Suspension Box! Pay €50M fine, use Appeal, or roll doubles.',
    'center.rollPrompt': "{player}'s turn — Roll Match Dice to advance!",
    'center.managePrompt': '{player}: Upgrade clubs, propose trades, or click End Turn.',
    'center.defaultPrompt': 'Click any board tile to inspect its official Club Ownership Certificate.',

    'player.roleHuman': 'HUMAN',
    'player.roleBot': 'BOT • {diff}',
    'player.net': 'Net: €{n}M',
    'player.clubs': 'Clubs: {n}',
    'player.tile': 'Tile #{n}',
    'player.redCard': 'SUSPENDED ({n}/3)',
    'player.appeal': 'Appeal x{n}',
    'player.bankrupt': 'BANKRUPT',
    'board.mortgaged': 'MORTGAGED',
    'board.derbyBadge': 'DERBY +25%',
    'board.megaBadge': '★5 MEGA',
    'board.rentBadge': 'RENT €{amt}M',
    'board.rentUtilBadge': 'RENT {mult}x🎲',

    'cert.modalTitle': 'Club Ownership Certificate',
    'cert.backPortfolio': '← Portfolio',
    'cert.ownedBy': 'Owned: {name}',
    'cert.unowned': 'Unowned',
    'cert.price': 'Price',
    'cert.mortgage': 'Mortgage',
    'cert.upgrade': 'Upgrade',
    'cert.btnUpgrade': '+ Upgrade (€{cost}M)',
    'cert.btnSellUpgrade': 'Sell Upgrade',
    'cert.btnUnmortgage': 'Unmortgage (€{cost}M)',
    'cert.btnMortgage': 'Mortgage (+€{val}M)',
    'cert.derbyActive': '🔥 DERBY +25% BONUS ACTIVE (2+ Same-League Clubs)',
    'cert.stadiumRentRow': 'If {n} Iconic Stadiums owned',
    'cert.util1Row': '1 Commercial Asset Owned',
    'cert.util2Row': 'Both Commercial Assets Owned',
    'cert.util4x': '4x Dice Roll',
    'cert.util10x': '10x Dice Roll',
    'cert.portfolioTitle': "{name}'s Club Portfolio",
    'cert.liquidCash': 'Liquid Cash: €{cash}M',
    'cert.noAssets': 'You do not own any clubs or stadium assets yet.',
    'cert.manageDeed': 'Manage Deed',

    'auction.kicker': 'LIVE TRANSFER AUCTION',
    'auction.listPrice': 'List €{price}M',
    'auction.highBid': 'Highest Bid by {name}',
    'auction.openingBid': 'Opening Bid',
    'auction.turnToAct': 'Turn to act: {name} (€{cash}M)',
    'auction.bidBtn': 'Bid €{amt}M',
    'auction.foldBtn': 'Fold',
    'auction.botEval': '{name} ({diff} AI) is evaluating the bid...',

    'trade.title': '🤝 Transfer Window Deal',
    'trade.offers': '{name} Offers (€{cash}M max)',
    'trade.sends': '{name} Sends (€{cash}M max)',
    'trade.cashLabel': 'Cash (€M)',
    'trade.noAssets': 'No tradeable clubs (sell upgrades first).',
    'trade.submitBtn': 'Propose Transfer Deal',

    'event.chanceKicker': 'VAR & FIFA BULLETIN',
    'event.communityKicker': 'DRESSING ROOM & SPONSORS',
    'event.checkingVar': 'CHECKING VAR...',
    'event.confirmBtn': 'Confirm Ruling ({name})',
    'event.botTimer': 'Auto-continuing in 2.2s...',

    'penalty.title': 'Penalty Shootout',
    'penalty.prize': 'Prize: €{amt}M',
    'penalty.subtitle': '{name} steps up to the penalty spot! Pick a target corner to beat the keeper.',
    'penalty.prompt': 'Choose your shot placement',
    'penalty.goal': 'GOAL! Top-class finish past the keeper (+€{amt}M)!',
    'penalty.saved': 'SAVED! Keeper guessed {zone}!',
    'penalty.zone.top-left': 'Top Left',
    'penalty.zone.top-center': 'Top Center',
    'penalty.zone.top-right': 'Top Right',
    'penalty.zone.bottom-left': 'Low Left',
    'penalty.zone.bottom-right': 'Low Right',

    'curtain.kicker': 'PASS-AND-PLAY HANDOFF',
    'curtain.turn': "{name}'s Turn",
    'curtain.subtitle': 'Hand the device to {name} (€{cash}M) before pressing Ready.',
    'curtain.ready': "I'm Ready — Start Turn",

    'hof.title': '🏆 Managers Hall of Fame',
    'hof.mysql': 'MySQL Live Rankings',
    'hof.local': 'Local Rankings',
    'hof.empty': 'No champions recorded yet. Complete a match to claim #1!',
    'hof.colRank': '#',
    'hof.colManager': 'Manager',
    'hof.colDiff': 'Difficulty',
    'hof.colClubs': 'Clubs',
    'hof.colTurns': 'Turns',
    'hof.colWealth': 'Total Wealth',

    'victory.kicker': 'CHAMPION OF EUROPE & NUSANTARA',
    'victory.subtitle': '{reason} in {turns} turns',
    'victory.netWorth': 'Net Worth',
    'victory.clubsOwned': 'Clubs Owned',
    'victory.penaltiesWon': 'Penalties Won',
    'victory.backLobby': 'Return to Locker Room',

    'token.trophy': 'Champions Trophy',
    'token.boot': 'Golden Boot',
    'token.ball': 'Match Ball',
    'token.board': 'Tactical Board',
    'token.whistle': 'Referee Whistle',
    'token.crown': 'Club Crown',

    'log.matchKickoff': 'Match "{name}" kicked off with {count} managers!',
    'log.rolled': '{name} rolled {d1} + {d2} = {total}{doubles}.',
    'log.doublesTag': ' (DOUBLES!)',
    'log.doublesEscape': '{name} rolled DOUBLES to clear the Suspension Box!',
    'log.jailExpired': "{name}'s 3rd suspension turn expired — mandatory €{amt}M fine!",
    'log.jailStay': '{name} stays in the Suspension Box ({turns}/3).',
    'log.threeDoubles': '{name} rolled 3 consecutive doubles! Sent to the Suspension Box!',
    'log.passGo': '{name} passed KICK-OFF and collected €{amt}M gate revenue!',
    'log.paidTax': '{name} paid €{amt}M for {tile}.',
    'log.varRedCard': '{name} received a straight VAR RED CARD! Suspended to tile 10.',
    'log.claimedPot': '{name} claimed the €{amt}M Pre-Season Tour Jackpot Pot!',
    'log.bought': '{name} acquired {tile} for €{amt}M!',
    'log.declinedAuction': '{name} passed on {tile} — opening transfer auction!',
    'log.paidRent': "{name} visited {owner}'s {tile} and owes €{amt}M matchday fee.",
    'log.mortgagedVisit': '{tile} is mortgaged — no matchday fee collected.',
    'log.bonusRoll': '{name} rolled doubles and earns a bonus roll!',
    'log.upgraded': '{name} upgraded {tile} to {tier} (-€{cost}M).',
    'log.downgraded': '{name} sold an upgrade at {tile} (+€{refund}M).',
    'log.mortgaged': '{name} mortgaged {tile} for €{amt}M.',
    'log.unmortgaged': '{name} unmortgaged {tile} (-€{cost}M).',
    'log.bailPaid': '{name} paid the €{amt}M fine and cleared Suspension.',
    'log.appealUsed': '{name} used a FIFA Arbitration Appeal card to lift the Red Card ban!',
    'log.auctionBid': 'Auction: {name} bids €{amt}M for {tile}.',
    'log.auctionSold': 'SOLD! {name} wins {tile} at auction for €{amt}M!',
    'log.auctionNoBids': 'Auction closed with no bids — {tile} stays on the transfer list.',
    'log.penaltyGoal': 'GOAL! {name} scored the Penalty Shootout (+€{amt}M)!',
    'log.penaltySaved': "SAVED! {name}'s penalty was denied by the keeper.",
    'log.bankrupt': 'ADMINISTRATION! {name} is BANKRUPT ({reason}) and exits the league!',
    'log.champion': 'CHAMPION CROWNED! {name} wins {match} ({reason})!',
    'log.tradeDone': 'TRANSFER COMPLETED: {from} & {to} swapped {c1} vs {c2} clubs!',
    'log.savedMysql': 'Fixture {code} saved to MySQL.',
    'log.savedLocal': 'Fixture {code} saved locally.',
    'log.resumed': 'Resumed fixture {code}',

    'msg.needUpgradeCash': 'Need €{cost}M to upgrade.',
    'msg.noCashBuy': 'Insufficient transfer budget!',
    'msg.noCashBid': 'Not enough funds for that bid!',
    'msg.bidTooLow': 'Bid must exceed current highest bid.',
    'msg.notFoundMatch': 'Could not locate saved fixture.',
    'msg.tradeInvalid': 'Invalid trade partners.',
    'msg.tradeNoCash': 'Insufficient cash for transfer deal.',
    'msg.tradeSellUpgrades': 'Sell upgrades on {tile} before trading it.',
    'msg.tradeSigned': 'Transfer deal signed!',
    'msg.tradeAccepted': '{name} signs off on the transfer agreement!',
    'msg.tradeRejected': '{name} rejected the deal (valued assets €{out}M vs €{in}M offered).',
    'msg.tradeLowCash': '{name} needs more transfer liquidity.',
  },
};

const UPGRADE_LABELS_I18N = {
  id: ['Kepemilikan Dasar', 'Lapangan Latihan', 'Akademi Muda', 'VIP Hospitality', 'Tribun Utara', 'Mega Stadion'],
  en: ['Base Ownership', 'Training Ground', 'Youth Academy', 'VIP Hospitality', 'North Stand Expansion', 'Mega Stadium'],
};

const LEAGUE_LABELS_I18N = {
  id: {
    challenger: 'Derbi Nusantara',
    iberian_dutch: 'Talenta Atlantik',
    serie_a: 'Raksasa Serie A',
    bundesliga: 'Elit Bundesliga',
    ligue_1: 'Raksasa Prancis',
    premier_league: 'Liga Primer Inggris',
    super_elite: 'Adidaya Kontinental',
    galacticos: 'Permata Mahkota',
    hub: 'Stadion Ikonik',
    media: 'Hak Komersial',
  },
  en: {
    challenger: 'Nusantara Derby',
    iberian_dutch: 'Atlantic Talents',
    serie_a: 'Serie A Giants',
    bundesliga: 'Bundesliga Elite',
    ligue_1: 'French Heavyweights',
    premier_league: 'Premier League',
    super_elite: 'Continental Superpowers',
    galacticos: 'Crown Jewels',
    hub: 'Iconic Stadiums',
    media: 'Commercial Rights',
  },
};

const SPECIAL_TILES_ID = {
  0: {
    name: 'MULAI (KICK-OFF)',
    short_name: 'KICK-OFF',
    league_label: 'Awal Pertandingan',
    flavor_text: 'Terima €200M pendapatan hak siar & tiket setiap kali melewati atau mendarat di petak ini.',
  },
  2: {
    name: 'Ruang Ganti & Sponsor',
    short_name: 'Ruang Ganti',
    league_label: 'Operasional Klub',
    flavor_text: 'Ambil kartu Ruang Ganti & Sponsor untuk bonus komersial atau insiden skuad.',
  },
  4: {
    name: 'Pajak Financial Fair Play',
    short_name: 'Pajak FFP',
    league_label: 'Kepatuhan UEFA',
    flavor_text: 'Bayar pajak kepatuhan FFP €200M ke dalam Pot Jackpot Pra-Musim.',
  },
  7: {
    name: 'Buletin VAR & FIFA',
    short_name: 'Review VAR',
    league_label: 'Perangkat Laga',
    flavor_text: 'Ambil kartu Buletin VAR & FIFA — keputusan wasit, denda, atau laga tandang mendadak.',
  },
  10: {
    name: 'RUANG SKORSING (Lewat)',
    short_name: 'Ruang Skorsing',
    league_label: 'Komisi Disiplin',
    flavor_text: 'Sekadar melintas di pinggir lapangan — kecuali sedang menjalani skorsing 3 giliran Kartu Merah.',
  },
  12: {
    name: 'Hak Siar TV Global',
    short_name: 'Siaran TV',
    league_label: 'Hak Komersial',
    flavor_text: 'Kumpulkan 4x angka dadu (atau 10x jika memiliki kedua aset Hak Komersial).',
  },
  17: {
    name: 'Ruang Ganti & Sponsor',
    short_name: 'Ruang Ganti',
    league_label: 'Operasional Klub',
    flavor_text: 'Ambil kartu Ruang Ganti & Sponsor untuk bonus komersial atau insiden skuad.',
  },
  20: {
    name: 'TUR PRA-MUSIM',
    short_name: 'Pra-Musim',
    league_label: 'Tur & Pot Jackpot',
    flavor_text: 'Istirahatkan skuad, klaim Pot Jackpot Liga, dan ikuti Adu Penalti berhadiah!',
  },
  22: {
    name: 'Buletin VAR & FIFA',
    short_name: 'Review VAR',
    league_label: 'Perangkat Laga',
    flavor_text: 'Ambil kartu Buletin VAR & FIFA — keputusan wasit, denda, atau laga tandang mendadak.',
  },
  28: {
    name: 'Kontrak Jersey & Merch',
    short_name: 'Hak Merch',
    league_label: 'Hak Komersial',
    flavor_text: 'Kumpulkan 4x angka dadu (atau 10x jika memiliki kedua aset Hak Komersial).',
  },
  30: {
    name: 'KARTU MERAH VAR!',
    short_name: 'Kartu Merah!',
    league_label: 'Keputusan Wasit',
    flavor_text: 'Skorsing langsung! Masuk ke Ruang Skorsing (petak 10) tanpa menerima bonus €200M.',
  },
  33: {
    name: 'Ruang Ganti & Sponsor',
    short_name: 'Ruang Ganti',
    league_label: 'Operasional Klub',
    flavor_text: 'Ambil kartu Ruang Ganti & Sponsor untuk bonus komersial atau insiden skuad.',
  },
  36: {
    name: 'Buletin VAR & FIFA',
    short_name: 'Review VAR',
    league_label: 'Perangkat Laga',
    flavor_text: 'Ambil kartu Buletin VAR & FIFA — keputusan wasit, denda, atau laga tandang mendadak.',
  },
  38: {
    name: 'Pajak Transfer Mewah',
    short_name: 'Pajak Mewah',
    league_label: 'Biro Transfer',
    flavor_text: 'Bayar pajak agen super sebesar €100M ke dalam Pot Jackpot Pra-Musim.',
  },
};

const CARDS_ID = {
  1: { title: 'Bonus Liga Champions UEFA', description: 'Klubmu lolos ke fase gugur! Terima hadiah UEFA sebesar €150M.' },
  2: { title: 'Maju ke Kick-Off', description: 'Jeda internasional usai lebih cepat. Kembali ke MULAI (GO) dan terima €200M!' },
  3: { title: 'Laga Ekshibisi Bernabéu', description: 'Diundang ke pertandingan gala di markas Real Madrid CF. Langsung menuju petak 39!' },
  4: { title: 'Duel Piala di Anfield', description: 'Jadwal padat mengirim skuadmu ke Liverpool FC (ambil €200M jika melewati Kick-Off).' },
  5: { title: 'Kartu Merah Retroaktif VAR!', description: 'Tayangan ulang VAR menangkap pelanggaran keras. Masuk Ruang Skorsing tanpa menerima €200M.' },
  6: { title: 'Banding Arbitrase FIFA', description: 'Simpan kartu ini! Gunakan untuk menghapus Skorsing Kartu Merah secara gratis.' },
  7: { title: 'Audit Pemeliharaan Lapangan', description: 'UEFA mewajibkan renovasi rumput & lampu: bayar €25M per upgrade standar dan €100M per Mega Stadion.' },
  8: { title: 'Serangan Balik Kilat', description: 'Sayap cepat mendorong skuadmu maju 3 petak ke depan!' },
  9: { title: 'Jebakan Offside Gagal', description: 'Garis pertahanan terlalu tinggi! Mundur 3 petak seketika.' },
  10: { title: 'Adu Penalti Champions!', description: 'Maju ke titik putih! Menangkan mini-game Adu Penalti untuk hadiah hingga €180M.' },
  11: { title: 'Sponsor Utama Jersey Global', description: 'Sponsor depan jersey bernilai rekor resmi bergabung! Terima €200M.' },
  12: { title: 'Penjualan Bintang Akademi', description: 'Wonderkid U-19 kamu direkrut klub luar negeri dengan mahar tinggi. Terima €100M.' },
  13: { title: 'Tiket Derbi Ludes Terjual', description: 'Setiap manajer rival membayar €50M untuk paket hospitality laga derbi akbar.' },
  14: { title: 'Fisioterapi & Pemulihan Darurat', description: 'Badai cedera hamstring menimpa tim inti. Bayar €50M ke Pot Jackpot Liga.' },
  15: { title: 'Sengketa Komisi Agen', description: 'Biaya agen super melonjak tak terduga! Bayar €100M ke Pot Jackpot Liga.' },
  16: { title: 'Hak Penamaan Stadion', description: 'Raksasa teknologi global mensponsori nama stadionmu! Terima €150M.' },
  17: { title: 'Banding Arbitrase FIFA', description: 'Simpan kartu ini! Gunakan untuk membebaskan diri dari Skorsing tanpa denda €50M.' },
  18: { title: 'Bonus Kemenangan Skuad', description: 'Rekor kemenangan beruntun memicu bonus tim: bayar €25M kepada setiap manajer lain.' },
  19: { title: 'Retribusi Infrastruktur Klub', description: 'Pemerintah kota memperbarui akses stadion: bayar €40M per upgrade standar dan €115M per Mega Stadion.' },
  20: { title: 'Adu Penalti Festival Pra-Musim', description: 'Laga ekshibisi suporter! Tunjukkan ketenanganmu di Adu Penalti berhadiah €150M.' },
};

export function t(key, params = {}) {
  const table = DICT[currentLang] || DICT.id;
  let template = table[key] ?? DICT.en[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    template = template.replaceAll(`{${k}}`, String(v ?? ''));
  }
  return template;
}

export function getLocalizedUpgradeLabel(tierIdx) {
  const list = UPGRADE_LABELS_I18N[currentLang] || UPGRADE_LABELS_I18N.id;
  return list[tierIdx] || list[0];
}

export function getLocalizedLeagueLabel(leagueGroup, fallback = '') {
  if (!leagueGroup) return fallback;
  return LEAGUE_LABELS_I18N[currentLang]?.[leagueGroup] || fallback;
}

export function getLocalizedTile(tile) {
  if (!tile) return tile;
  if (currentLang === 'id') {
    const special = SPECIAL_TILES_ID[tile.position];
    if (special) {
      return {
        ...tile,
        name: special.name,
        short_name: special.short_name,
        league_label: special.league_label,
        flavor_text: special.flavor_text,
      };
    }
    return {
      ...tile,
      league_label: getLocalizedLeagueLabel(tile.league_group, tile.league_label),
    };
  }
  return {
    ...tile,
    league_label: getLocalizedLeagueLabel(tile.league_group, tile.league_label),
  };
}

export function getLocalizedCard(card) {
  if (!card) return card;
  if (currentLang === 'id' && CARDS_ID[card.id]) {
    return {
      ...card,
      title: CARDS_ID[card.id].title,
      description: CARDS_ID[card.id].description,
    };
  }
  return card;
}

export function formatLogEntry(entry, tiles = []) {
  if (!entry) return '';
  if (!entry.i18nKey) return entry.text || '';
  const params = { ...(entry.i18nParams || {}) };
  if (params.tilePos !== undefined && tiles[params.tilePos]) {
    params.tile = getLocalizedTile(tiles[params.tilePos]).name;
  }
  if (params.tierIdx !== undefined) {
    params.tier = getLocalizedUpgradeLabel(params.tierIdx);
  }
  if (params.isDoubles !== undefined) {
    params.doubles = params.isDoubles ? t('log.doublesTag') : '';
  }
  return t(entry.i18nKey, params);
}

export function renderLangToggleHtml() {
  const idActive = currentLang === 'id';
  return `
    <div class="lang-switcher" role="group" aria-label="Language Switcher">
      <button type="button" class="lang-pill-btn ${idActive ? 'active' : ''}" data-set-lang="id">🇮🇩 ID</button>
      <button type="button" class="lang-pill-btn ${!idActive ? 'active' : ''}" data-set-lang="en">🇬🇧 EN</button>
    </div>
  `;
}
