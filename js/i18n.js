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
    'lobby.savedBtn': '💾 Laga Tersimpan',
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
    'hud.controls': 'Kelola Klub & Barter',
    'hud.barterBtn': '⇄ Bursa Barter',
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
    'hud.cam25d': '2.5D Stadium',
    'hud.cam2d': '2D Broadcast',
    'hud.camFollow': 'Ikuti Giliran',
    'hud.pov2dShort': '2D',
    'hud.pov25dShort': '2.5D',
    'hud.povFollowShort': 'Ikuti',
    'hud.rotLeft': 'Putar Kiri 90°',
    'hud.rotRight': 'Putar Kanan 90°',
    'hud.expandLog': 'Riwayat Komentar Laga',
    'hud.historyTitle': '📜 Riwayat Komentar Laga',
    'hud.zoomIn': 'Perbesar (+)',
    'hud.zoomOut': 'Perkecil (-)',
    'hud.zoomReset': 'Reset',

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
    'center.buyPrompt': 'GILIRAN ANDA: Beli {tile} (€{price}M), atau lelang supaya semua bisa menawar.',
    'center.btnBuy': 'Beli €{price}M',
    'center.btnAuction': 'Tolak & Lelang',
    'center.botThinking': '{player} ({diff} AI) sedang menganalisis pasar transfer...',
    'center.jailedPrompt': '{player} terkena Skorsing Kartu Merah! Bayar €50M, pakai Banding, atau lempar angka kembar.',
    'center.rollPrompt': 'GILIRAN ANDA ({player}): Lempar Dadu Laga untuk melangkah!',
    'center.managePrompt': 'GILIRAN ANDA ({player}): Upgrade klub, ajukan barter, atau klik Akhiri Giliran.',
    'center.defaultPrompt': 'Klik petak mana saja di papan untuk memeriksa Akta Klub & tabel sewa.',
    'center.roundLabel': 'Ronde {n}',
    'center.timerRelax': 'Santai',
    'center.timerBlitz': 'Blitz {t}',
    'center.stickerGoal': '⚽ GOL!',
    'center.stickerVar': '🟥 VAR!',
    'center.stickerOuch': '😱 AMPUN!',
    'center.stickerBoss': '🤑 SULTAN!',

    // Federation Bank Loan
    'loan.title': 'Dana Talangan Federasi',
    'loan.desc': 'Pinjam €500M (1x/laga). Cicilan otomatis €120M/lap KICK-OFF (5x) — blokir kemenangan sebelum lunas.',
    'loan.borrowBtn': '🏦 Pinjam €500M',
    'loan.repayBtn': '✅ Lunasi (€{amt}M)',
    'loan.statusAvailable': 'Tersedia 1x',
    'loan.statusActive': 'Cicilan {left}/5 Lap',
    'loan.statusCleared': 'Lunas',
    'loan.unavailable': 'Pinjaman hanya bisa diambil saat fase manajemen/lempar giliranmu.',
    'loan.onlyActive': 'Hanya pemain yang sedang bertugas yang dapat meminjam.',
    'loan.alreadyUsed': 'Dana Talangan Federasi hanya dapat dipinjam 1x per pertandingan.',
    'loan.noDebt': 'Tidak ada sisa cicilan pinjaman.',
    'loan.needCashPayoff': 'Butuh €{amt}M tunai untuk melunasi seluruh cicilan.',
    'loan.borrowedToast': '+€{amt}M Dana Talangan Federasi cair! Cicilan €120M per lap KICK-OFF.',
    'loan.clearedToast': 'Dana Talangan Federasi LUNAS!',
    'log.loanBorrowed': '🏦 {name} mencairkan Dana Talangan €{amt}M (cicilan €{inst}M x {laps} lap).',
    'log.loanInstallment': '🏦 Cicilan Dana Talangan {name}: -€{amt}M (sisa {left} lap).',
    'log.loanCleared': '✅ Dana Talangan Federasi milik {name} telah LUNAS!',
    'log.victoryBlockedByLoan': '⚠️ {name} menyingkirkan semua rival, tapi kemenangan DITUNDA sampai sisa cicilan ({laps} lap) dilunasi!',

    // Human Barter Review
    'trade.reviewTitle': 'Persetujuan Bursa Barter',
    'trade.reviewHandoff': 'Serahkan perangkat ke {name} untuk menyetujui atau menolak proposal barter dari {from}.',
    'trade.acceptBtn': '✅ Terima Barter',
    'trade.rejectBtn': '❌ Tolak Barter',
    'trade.rejectedHuman': '{name} menolak proposal barter.',
    'trade.emptyOffer': 'Pilih minimal 1 klub atau uang tunai pada salah satu sisi.',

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

    'trade.title': '🤝 Bursa Transfer & Mystery Scout',
    'trade.tabDeals': '🤝 Negosiasi Klub',
    'trade.tabScout': '🎁 Mystery Scout Pack',
    'trade.offers': '{name} Menawarkan (maks €{cash}M)',
    'trade.sends': '{name} Mengirim (maks €{cash}M)',
    'trade.cashLabel': 'Uang Tunai (€M)',
    'trade.noAssets': 'Tidak ada klub yang bisa ditukar (jual upgrade dahulu).',
    'trade.submitBtn': 'Ajukan Kesepakatan Transfer',

    // Buffs & Marquee
    'buff.upgrade_discount': 'Diskon Upgrade 50%',
    'buff.marquee_boost': 'Bintang Marquee (+30%)',
    'buff.rent_shield': 'Perisai Kebal Sewa',
    'cert.marqueeActive': '⭐ MARQUEE SIGNING +30% AKTIF',
    'cert.applyMarquee': '⭐ Pasang Marquee (+30% Sewa)',
    'cert.btnUpgradeDiscount': '+ Upgrade 50% OFF (€{cost}M)',
    'board.marqueeTag': '⭐+30%',

    // A. Gacha Mystery Scout Pack
    'scout.title': '🎁 Mystery Scout Pack',
    'scout.subtitle': 'Buka 1 pack per giliran untuk merekrut pemain bintang & kupon taktis!',
    'scout.usedThisTurn': 'Kamu sudah membuka Mystery Scout Pack pada giliran ini.',
    'scout.silverTitle': 'Silver Scout Pack',
    'scout.silverDesc': '45% Common • 30% Rare • 18% Epic • 7% Legendary',
    'scout.goldTitle': 'Gold Icon Pack',
    'scout.goldDesc': '20% Common • 35% Rare • 30% Epic • 15% Legendary',
    'scout.openBtn': 'Buka (€{price}M)',
    'scout.opening': 'MEMANTAU BAKAT...',
    'scout.rarity.common': 'COMMON • PEMAIN PELAPIS',
    'scout.rarity.rare': 'RARE • SUPER SUB',
    'scout.rarity.epic': 'EPIC • MARQUEE SIGNING',
    'scout.rarity.legendary': 'LEGENDARY • BALLON D\'OR ICON',
    'scout.reward.common': 'Pengembalian tiket instan +€40M masuk ke kas klub!',
    'scout.reward.rare': 'Kupon Diskon Upgrade Fasilitas 50% tersimpan di inventarismu!',
    'scout.reward.epic': 'Pilih 1 klub milikmu untuk diberi badge Bintang Marquee (+30% sewa permanen)!',
    'scout.reward.epicStored': 'Belum ada klub tersedia — kartu Marquee Signing (+30%) disimpan di inventarismu!',
    'scout.reward.legendary': 'Perisai Kebal Sewa 1x + Bonus Sponsor Ballon d\'Or +€300M!',
    'scout.pickClubPrompt': 'Pilih klub untuk menerima Marquee Signing (+30% Sewa):',
    'scout.claimBtn': 'Klaim & Lanjutkan',

    // B. Rulet Banding VAR
    'varGamble.title': '⚖️ Rulet Banding VAR (50:50)',
    'varGamble.taxDesc': 'Kamu terkena {title} sebesar €{amt}M. Bayar aman atau pertaruhkan di Rulet Banding VAR?',
    'varGamble.jailDesc': 'Wasit mengacungkan Kartu Merah ({title})! Masuk Ruang Skorsing atau ajukan Banding VAR 50:50?',
    'varGamble.safeTaxBtn': 'Bayar Aman (€{amt}M)',
    'varGamble.safeJailBtn': 'Terima Skorsing (Aman)',
    'varGamble.spinBtn': '🎡 Ajukan Banding VAR (50:50)',
    'varGamble.accepted': 'BANDING DITERIMA!',
    'varGamble.rejected': 'BANDING DITOLAK!',
    'varGamble.winTax': 'Putusan VAR membatalkan denda! Bayar €0.',
    'varGamble.loseTax': 'Banding gagal! Denda berlipat 2x (€{amt}M) masuk ke POT PRA-MUSIM.',
    'varGamble.winJail': 'Kartu merah dicabut VAR! Kamu bebas melanjutkan pertandingan.',
    'varGamble.loseJail': 'Banding ditolak! Tetap masuk Ruang Skorsing + denda federasi €100M.',

    // C. Taruhan Big Match
    'bigMatch.title': '⚽ Taruhan Big Match (Pekan {week})',
    'bigMatch.subtitle': 'Semua manajer ikut bertaruh! Pilih nominal dan hasil laga akbar pekan ini.',
    'bigMatch.homeWin': 'Tuan Rumah Menang (1.8x)',
    'bigMatch.draw': 'Seri (3.2x)',
    'bigMatch.awayWin': 'Tamu Menang (2.5x)',
    'bigMatch.skip': 'Lewati Taruhan',
    'bigMatch.stakeLabel': 'Nominal Taruhan:',
    'bigMatch.handoff': 'Serahkan perangkat ke {name} (€{cash}M) untuk pasang taruhan rahasia',
    'bigMatch.readyBet': 'Siap Pasang Taruhan',
    'bigMatch.lockBet': 'Kunci Taruhan',
    'bigMatch.simulating': 'PERTANDINGAN LANGSUNG...',
    'bigMatch.fullTime': 'PELUIT PANJANG — FULL TIME!',
    'bigMatch.payoutTitle': 'Hasil Pembayaran Taruhan:',
    'bigMatch.wonLine': '{name} menang +€{amt}M!',
    'bigMatch.lostLine': '{name} kalah taruhan (€{amt}M).',
    'bigMatch.continueBtn': 'Lanjutkan Pertandingan',

    // D. Adu Penalti Sudden Death
    'sdPenalty.title': '🥅 Adu Penalti Sudden Death!',
    'sdPenalty.prompt': 'Sewa di {tile} milik {owner} mencapai €{rent}M! Bayar normal atau tantang Adu Penalti (0% atau 150%)?',
    'sdPenalty.payNormal': 'Bayar Normal (€{rent}M)',
    'sdPenalty.challengeBtn': '⚽ Tantang Adu Penalti (0% atau €{pen}M)',
    'sdPenalty.pickShooter': '{name} (Penendang): Pilih arah tendangan rahasia!',
    'sdPenalty.handoffKeeper': 'Serahkan perangkat ke Pemilik Klub ({name} — Kiper)!',
    'sdPenalty.readyKeeper': 'Saya Kiper — Siap Menepis',
    'sdPenalty.pickKeeper': '{name} (Kiper): Pilih arah lompatan untuk menepis!',
    'sdPenalty.dir.left': '⬅️ Kiri',
    'sdPenalty.dir.center': '⬆️ Tengah',
    'sdPenalty.dir.right': '➡️ Kanan',
    'sdPenalty.goalResult': 'GOL! Penendang menaklukkan kiper — Sewa GRATIS (€0)!',
    'sdPenalty.savedResult': 'DITEPIS! Penalti gagal — Denda 150% (€{amt}M) ke {owner}!',

    // E. Free-Kick Timing Bar
    'freekick.title': '🎯 Tantangan Tendangan Bebas!',
    'freekick.subtitle': 'Hentikan penanda di zona Tengah Emas untuk menyapu bersih POT PRA-MUSIM (€{pot}M)!',
    'freekick.shootBtn': '⚽ TENDANG! (Spasi)',
    'freekick.goldHit': 'SEMPURNA! Tendangan melengkung masuk pojok atas — Menang 100% (+€{amt}M)!',
    'freekick.greenHit': 'BAGUS! Bola membentur tiang dalam dan masuk — Menang 50% (+€{amt}M)!',
    'freekick.redMiss': 'MELAMBUNG! Tendangan melebar — Setor €50M ke POT PRA-MUSIM.',

    // F. Blind Auction / Lelang Gelap
    'blindAuction.title': '🕵️ Lelang Gelap (Bursa Tertutup)',
    'blindAuction.subtitle': 'Semua manajer mengirim tawaran rahasia sekaligus. Tawaran tertinggi menang!',
    'blindAuction.minBid': 'Minimal tawaran: €{min}M',
    'blindAuction.handoff': 'Serahkan perangkat ke {name} (€{cash}M) untuk menulis tawaran rahasia.',
    'blindAuction.readyBtn': 'Buka Formulir Rahasia',
    'blindAuction.yourBid': 'Tawaran Rahasiamu (€M):',
    'blindAuction.submitBid': 'Kunci Tawaran Rahasia',
    'blindAuction.passBid': 'Lewati Lelang',
    'blindAuction.countdown': 'Membuka amplop tawaran dalam {n}...',
    'blindAuction.winner': 'PEMENANG: {name} mengamankan {tile} seharga €{amt}M!',
    'blindAuction.tieRoll': 'SERI €{amt}M! Lempar dadu penentu antara {names}...',
    'blindAuction.noBids': 'Tidak ada tawaran masuk — {tile} tetap di pasar bebas.',

    // Additional Logs
    'log.scoutPack': '{name} membuka {pack} dan mendapat {rarity}!',
    'log.marqueeApplied': '{name} memasang Bintang Marquee (+30% sewa) di {tile}!',
    'log.shieldBlocked': '🛡️ Perisai Kebal Sewa milik {name} memblokir tagihan €{amt}M di {tile}!',
    'log.varGambleWin': '⚖️ Banding VAR {name} DITERIMA! Lolos dari {reason}.',
    'log.varGambleLose': '⚖️ Banding VAR {name} DITOLAK! Penalti ganda €{amt}M.',
    'log.bigMatchResult': '⚽ Big Match Pekan {week}: {home} {hg}-{ag} {away}!',
    'log.sdPenaltyWin': '🥅 {name} mencetak GOL Sudden Death! Lolos dari sewa di {tile}.',
    'log.sdPenaltyLose': '🧤 Tendangan {name} DITEPIS! Membayar 150% (€{amt}M) ke {owner}.',
    'log.freeKickWin': '🎯 Free-Kick {name} masuk sasaran! Memenangkan €{amt}M.',
    'log.freeKickMiss': '🎯 Free-Kick {name} melenceng! Menyetor €50M ke POT PRA-MUSIM.',
    'log.blindWin': '🕵️ Lelang Gelap: {name} memenangkan {tile} dengan tawaran tertutup €{amt}M!',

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

    // Tokens & Cartoon Avatars
    'token.trophy': 'Tactical Boss',
    'token.boot': 'Wonderkid Striker',
    'token.ball': 'Giant Goalkeeper',
    'token.board': 'Hairdryer Legend',
    'token.whistle': 'Robo-Coach AI',
    'token.crown': 'Cyber Tactician',
    'avatar.tactical_boss': 'Tactical Boss',
    'avatar.wonderkid': 'Wonderkid Striker',
    'avatar.giant_keeper': 'Giant Goalkeeper',
    'avatar.hairdryer_legend': 'Hairdryer Legend',
    'avatar.robo_coach': 'Robo-Coach AI',
    'avatar.cyber_tactician': 'Cyber Tactician',

    // Comic Banners & Speech Bubbles
    'comic.great': 'HEBAT!',
    'comic.foul': 'PELANGGARAN!',
    'comic.bonus': 'BONUS!',
    'bubble.goal': 'GOL!',
    'bubble.ouch': 'AMPUN!',
    'bubble.derby': 'DERBY!',
    'bubble.redCard': 'KARTU MERAH!',
    'bubble.boss': 'SULTAN!',
    'bubble.lucky': 'HOKI!',
    'bubble.shield': 'KEBAL!',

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
    'lobby.savedBtn': '💾 Saved Matches',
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
    'hud.controls': 'Manage Clubs & Barter',
    'hud.barterBtn': '⇄ Trade Barter',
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
    'hud.cam25d': '2.5D Stadium',
    'hud.cam2d': '2D Broadcast',
    'hud.camFollow': 'Follow Turn',
    'hud.pov2dShort': '2D',
    'hud.pov25dShort': '2.5D',
    'hud.povFollowShort': 'Follow',
    'hud.rotLeft': 'Rotate Left 90°',
    'hud.rotRight': 'Rotate Right 90°',
    'hud.expandLog': 'Full Match Commentary',
    'hud.historyTitle': '📜 Match Commentary History',
    'hud.zoomIn': 'Zoom In (+)',
    'hud.zoomOut': 'Zoom Out (-)',
    'hud.zoomReset': 'Reset',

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
    'center.buyPrompt': 'YOUR TURN: Buy {tile} for €{price}M, or send to auction so everyone can bid.',
    'center.btnBuy': 'Buy for €{price}M',
    'center.btnAuction': 'Decline & Auction',
    'center.botThinking': '{player} ({diff} AI) is analyzing the transfer market...',
    'center.jailedPrompt': '{player} is in the Suspension Box! Pay €50M fine, use Appeal, or roll doubles.',
    'center.rollPrompt': "YOUR TURN ({player}): Roll Match Dice to advance!",
    'center.managePrompt': 'YOUR TURN ({player}): Upgrade clubs, propose barter, or click End Turn.',
    'center.defaultPrompt': 'Click any board tile to inspect its official Club Ownership Certificate.',
    'center.roundLabel': 'Round {n}',
    'center.timerRelax': 'Relaxed',
    'center.timerBlitz': 'Blitz {t}',
    'center.stickerGoal': '⚽ GOAL!',
    'center.stickerVar': '🟥 VAR!',
    'center.stickerOuch': '😱 OUCH!',
    'center.stickerBoss': '🤑 TYCOON!',

    // Federation Bank Loan
    'loan.title': 'Federation Bailout Loan',
    'loan.desc': 'Borrow €500M once/match. Auto-repaid €120M per KICK-OFF lap (5x) — blocks victory until repaid.',
    'loan.borrowBtn': '🏦 Borrow €500M',
    'loan.repayBtn': '✅ Pay Off (€{amt}M)',
    'loan.statusAvailable': '1x Available',
    'loan.statusActive': '{left}/5 Laps Left',
    'loan.statusCleared': 'Repaid',
    'loan.unavailable': 'Loan can only be taken during your active roll/management turn.',
    'loan.onlyActive': 'Only the active turn manager can request a Federation Loan.',
    'loan.alreadyUsed': 'Federation Bailout Loan can only be borrowed once per match.',
    'loan.noDebt': 'No remaining loan installments.',
    'loan.needCashPayoff': 'Need €{amt}M cash to clear remaining installments.',
    'loan.borrowedToast': '+€{amt}M Federation Bailout credited! €120M deducted per KICK-OFF lap.',
    'loan.clearedToast': 'Federation Bailout Loan REPAID!',
    'log.loanBorrowed': '🏦 {name} borrowed €{amt}M Federation Bailout (€{inst}M x {laps} laps).',
    'log.loanInstallment': '🏦 {name} loan installment: -€{amt}M ({left} laps left).',
    'log.loanCleared': '✅ {name} fully repaid their Federation Bailout Loan!',
    'log.victoryBlockedByLoan': '⚠️ {name} eliminated all rivals, but victory is BLOCKED until their remaining loan ({laps} laps) is repaid!',

    // Human Barter Review
    'trade.reviewTitle': 'Barter Trade Approval',
    'trade.reviewHandoff': 'Pass device to {name} to Accept or Reject the barter offer from {from}.',
    'trade.acceptBtn': '✅ Accept Barter',
    'trade.rejectBtn': '❌ Reject Barter',
    'trade.rejectedHuman': '{name} rejected the barter proposal.',
    'trade.emptyOffer': 'Select at least 1 club or cash amount on either side.',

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

    'trade.title': '🤝 Transfer Window & Mystery Scout',
    'trade.tabDeals': '🤝 Club Deals',
    'trade.tabScout': '🎁 Mystery Scout Pack',
    'trade.offers': '{name} Offers (€{cash}M max)',
    'trade.sends': '{name} Sends (€{cash}M max)',
    'trade.cashLabel': 'Cash (€M)',
    'trade.noAssets': 'No tradeable clubs (sell upgrades first).',
    'trade.submitBtn': 'Propose Transfer Deal',

    // Buffs & Marquee
    'buff.upgrade_discount': '50% Upgrade Coupon',
    'buff.marquee_boost': 'Marquee Star (+30%)',
    'buff.rent_shield': 'Rent Immunity Shield',
    'cert.marqueeActive': '⭐ MARQUEE SIGNING +30% ACTIVE',
    'cert.applyMarquee': '⭐ Sign Marquee (+30% Rent)',
    'cert.btnUpgradeDiscount': '+ Upgrade 50% OFF (€{cost}M)',
    'board.marqueeTag': '⭐+30%',

    // A. Gacha Mystery Scout Pack
    'scout.title': '🎁 Mystery Scout Pack',
    'scout.subtitle': 'Open 1 pack per turn for star buffs, facility discounts, and sponsor cash!',
    'scout.usedThisTurn': 'You have already opened a Mystery Scout Pack this turn.',
    'scout.silverTitle': 'Silver Scout Pack',
    'scout.silverDesc': '45% Common • 30% Rare • 18% Epic • 7% Legendary',
    'scout.goldTitle': 'Gold Icon Pack',
    'scout.goldDesc': '20% Common • 35% Rare • 30% Epic • 15% Legendary',
    'scout.openBtn': 'Open (€{price}M)',
    'scout.opening': 'SCOUTING WALKOUT...',
    'scout.rarity.common': 'COMMON • SQUAD ROTATION',
    'scout.rarity.rare': 'RARE • SUPER SUB',
    'scout.rarity.epic': 'EPIC • MARQUEE SIGNING',
    'scout.rarity.legendary': 'LEGENDARY • BALLON D\'OR ICON',
    'scout.reward.common': 'Instant ticket refund of +€40M credited to your club!',
    'scout.reward.rare': '50% Facility Upgrade Discount Coupon added to your inventory!',
    'scout.reward.epic': 'Assign a Star Player badge to one of your clubs for +30% permanent rent!',
    'scout.reward.epicStored': 'No clubs owned yet — Marquee Signing (+30%) saved to your inventory!',
    'scout.reward.legendary': '1x Rent Immunity Shield + €300M Ballon d\'Or sponsor bonus!',
    'scout.pickClubPrompt': 'Select a club to receive Marquee Signing (+30% Rent):',
    'scout.claimBtn': 'Claim & Continue',

    // B. Rulet Banding VAR
    'varGamble.title': '⚖️ VAR Appeal Roulette (50:50)',
    'varGamble.taxDesc': 'You owe €{amt}M for {title}. Pay safely or gamble on the 50:50 VAR Appeal Roulette?',
    'varGamble.jailDesc': 'Red Card issued ({title})! Serve suspension or risk a 50:50 VAR Appeal?',
    'varGamble.safeTaxBtn': 'Pay Safely (€{amt}M)',
    'varGamble.safeJailBtn': 'Accept Suspension',
    'varGamble.spinBtn': '🎡 Appeal to VAR (50:50)',
    'varGamble.accepted': 'APPEAL ACCEPTED!',
    'varGamble.rejected': 'APPEAL REJECTED!',
    'varGamble.winTax': 'VAR overturned the fine! You pay €0.',
    'varGamble.loseTax': 'Appeal failed! Fine doubled to €{amt}M into the PRE-SEASON POT.',
    'varGamble.winJail': 'Red card rescinded by VAR! You remain free.',
    'varGamble.loseJail': 'Appeal rejected! Suspended plus €100M federation fine.',

    // C. Taruhan Big Match
    'bigMatch.title': '⚽ Big Match Betting (Matchweek {week})',
    'bigMatch.subtitle': 'All active managers place bets on this week\'s headline clash!',
    'bigMatch.homeWin': 'Home Win (1.8x)',
    'bigMatch.draw': 'Draw (3.2x)',
    'bigMatch.awayWin': 'Away Win (2.5x)',
    'bigMatch.skip': 'Skip Bet',
    'bigMatch.stakeLabel': 'Stake Amount:',
    'bigMatch.handoff': 'Pass device to {name} (€{cash}M) to lock in a secret bet',
    'bigMatch.readyBet': 'Ready to Bet',
    'bigMatch.lockBet': 'Lock Bet',
    'bigMatch.simulating': 'LIVE MATCH SIMULATION...',
    'bigMatch.fullTime': 'FULL TIME WHISTLE!',
    'bigMatch.payoutTitle': 'Matchweek Payouts:',
    'bigMatch.wonLine': '{name} won +€{amt}M!',
    'bigMatch.lostLine': '{name} lost €{amt}M stake.',
    'bigMatch.continueBtn': 'Continue Match',

    // D. Adu Penalti Sudden Death
    'sdPenalty.title': '🥅 Sudden Death Penalty!',
    'sdPenalty.prompt': 'Rent at {owner}\'s {tile} is €{rent}M! Pay normally or challenge Sudden Death (0% or 150%)?',
    'sdPenalty.payNormal': 'Pay Normal (€{rent}M)',
    'sdPenalty.challengeBtn': '⚽ Challenge Penalty (0% or €{pen}M)',
    'sdPenalty.pickShooter': '{name} (Shooter): Secretly pick your shot direction!',
    'sdPenalty.handoffKeeper': 'Hand device to Club Owner ({name} — Goalkeeper)!',
    'sdPenalty.readyKeeper': 'I\'m Keeper — Ready to Dive',
    'sdPenalty.pickKeeper': '{name} (Keeper): Secretly choose dive direction!',
    'sdPenalty.dir.left': '⬅️ Left',
    'sdPenalty.dir.center': '⬆️ Center',
    'sdPenalty.dir.right': '➡️ Right',
    'sdPenalty.goalResult': 'GOAL! Beat the keeper — Rent waived (€0)!',
    'sdPenalty.savedResult': 'SAVED! Penalty denied — 150% rent (€{amt}M) paid to {owner}!',

    // E. Free-Kick Timing Bar
    'freekick.title': '🎯 Free-Kick Timing Challenge!',
    'freekick.subtitle': 'Stop the marker in the Gold center zone to win 100% of PRE-SEASON POT (€{pot}M)!',
    'freekick.shootBtn': '⚽ SHOOT! (Space)',
    'freekick.goldHit': 'TOP BINS! Curled into the Gold zone — Won 100% (+€{amt}M)!',
    'freekick.greenHit': 'NICE STRIKE! Green zone — Won 50% (+€{amt}M)!',
    'freekick.redMiss': 'OFF TARGET! Missed the goal — €50M deposited into PRE-SEASON POT.',

    // F. Blind Auction / Lelang Gelap
    'blindAuction.title': '🕵️ Blind Transfer Auction',
    'blindAuction.subtitle': 'All managers submit sealed bids in secret. Highest sealed bid wins!',
    'blindAuction.minBid': 'Minimum bid: €{min}M',
    'blindAuction.handoff': 'Pass device to {name} (€{cash}M) to enter a secret bid.',
    'blindAuction.readyBtn': 'Open Sealed Bid Form',
    'blindAuction.yourBid': 'Your Secret Bid (€M):',
    'blindAuction.submitBid': 'Lock Sealed Bid',
    'blindAuction.passBid': 'Pass Auction',
    'blindAuction.countdown': 'Unsealing bids in {n}...',
    'blindAuction.winner': 'WINNER: {name} signs {tile} for €{amt}M!',
    'blindAuction.tieRoll': 'TIE at €{amt}M! Dice roll-off between {names}...',
    'blindAuction.noBids': 'No sealed bids placed — {tile} stays unowned.',

    // Additional Logs
    'log.scoutPack': '{name} opened {pack} and packed {rarity}!',
    'log.marqueeApplied': '{name} applied Marquee Signing (+30% rent) to {tile}!',
    'log.shieldBlocked': '🛡️ {name}\'s Rent Immunity Shield blocked €{amt}M rent at {tile}!',
    'log.varGambleWin': '⚖️ {name}\'s VAR Appeal ACCEPTED! Cleared {reason}.',
    'log.varGambleLose': '⚖️ {name}\'s VAR Appeal REJECTED! Double penalty €{amt}M.',
    'log.bigMatchResult': '⚽ Matchweek {week} Big Match: {home} {hg}-{ag} {away}!',
    'log.sdPenaltyWin': '🥅 {name} scored Sudden Death Penalty! Paid €0 rent at {tile}.',
    'log.sdPenaltyLose': '🧤 {name}\'s penalty was SAVED! Paid 150% (€{amt}M) to {owner}.',
    'log.freeKickWin': '🎯 {name} nailed the Free-Kick! Won €{amt}M.',
    'log.freeKickMiss': '🎯 {name} missed the Free-Kick! Paid €50M into PRE-SEASON POT.',
    'log.blindWin': '🕵️ Blind Auction: {name} won {tile} with a sealed bid of €{amt}M!',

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

    // Tokens & Cartoon Avatars
    'token.trophy': 'Tactical Boss',
    'token.boot': 'Wonderkid Striker',
    'token.ball': 'Giant Goalkeeper',
    'token.board': 'Hairdryer Legend',
    'token.whistle': 'Robo-Coach AI',
    'token.crown': 'Cyber Tactician',
    'avatar.tactical_boss': 'Tactical Boss',
    'avatar.wonderkid': 'Wonderkid Striker',
    'avatar.giant_keeper': 'Giant Goalkeeper',
    'avatar.hairdryer_legend': 'Hairdryer Legend',
    'avatar.robo_coach': 'Robo-Coach AI',
    'avatar.cyber_tactician': 'Cyber Tactician',

    // Comic Banners & Speech Bubbles
    'comic.great': 'GREAT!',
    'comic.foul': 'FOUL!',
    'comic.bonus': 'BONUS!',
    'bubble.goal': 'GOAL!',
    'bubble.ouch': 'OUCH!',
    'bubble.derby': 'DERBY!',
    'bubble.redCard': 'RED CARD!',
    'bubble.boss': 'TYCOON!',
    'bubble.lucky': 'LUCKY!',
    'bubble.shield': 'SHIELD!',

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
