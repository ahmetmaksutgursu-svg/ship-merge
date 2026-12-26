import React, { memo, useState, useEffect, useRef, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, StatusBar, useWindowDimensions, Switch, AppState } from 'react-native';
import { Backdrop, Chest, Draggable, LapRunner, Sea } from './src/components/Sea';
import { LinearGradient } from 'expo-linear-gradient';
import ThemeChest from './src/components/ThemeChest';
import ThemeShop, { ThemeTry } from './src/components/ThemeShop';
import { harborList, harborPerks, harborTotal } from './src/constants/harbor';
import { TITLES, isEarned } from './src/constants/titles';
import Harbor from './src/components/Harbor';
import Titles, { TitleRow } from './src/components/Titles';
import { DEFAULT_SKIN, LOOKS, countFeatured, perksOf, rollSkin, skinOf, veteranGems } from './src/constants/skins';
import SpinWheel, { isSkipOn } from './src/components/SpinWheel';
import MathCheck from './src/components/MathCheck';
import AuthScreen from './src/components/AuthScreen';
import InstallBox from './src/components/InstallBox';
import { AGAIN_GEMS, ITEMS, awayBoost, bossPower, boostLength, chestLevel, chestSpeed, extraLapGems, hitPower, isShielded, itemBonus, marketRate, scoutExtra } from './src/constants/items';
import { dailyList, dayKey, isStale, newDaily } from './src/constants/daily';
import { readyThemes } from './src/constants/ships';
import { Asset } from 'expo-asset';
import Album from './src/components/Album';
import DailyTasks from './src/components/DailyTasks';
import { hasReturned, takeReturned } from './src/utils/googleReturn';
import { rememberCredential } from './src/utils/api';
import Guide, { GuideHand, GuideMark, guideStep, isGuideSeen, markGuideSeen } from './src/components/Guide';
import Raid, { Sunk } from './src/components/Raid';
import Space from './src/components/Space';
import Visitor from './src/components/Visitor';
import ShareFleet from './src/components/ShareFleet';
import Ico, { ICONS } from './src/components/Ico';
import Leaderboard from './src/components/Leaderboard';
import ToastHost, { toast } from './src/components/Toast';
import UnlockShow from './src/components/UnlockShow';
import GemLap from './src/components/GemLap';
import BoostLeft from './src/components/BoostLeft';
import { BIG_LEVEL, HUGE_LEVEL, QUESTS } from './src/constants/quests';
import { BOSS_EVERY, BOSS_FROM, BOSS_GEMS, BOSS_HITS, BOSS_STAYS, BOSS_STEAL, BOSS_TAKES, BOSS_WAIT, bossTurn, AWAY_MAX_MS, AWAY_RATE, EVENT_GAP, FLEET_HITS, FLEET_SHIPS, FLEET_STAYS, FLEET_STEAL, SCOUT_COST, SCOUT_EVERY, SCOUT_FROM, SCOUT_OUT, TAX_COST, TAX_EVERY, TAX_FROM, VISIT_STAYS, awayGold, GEM_COOL_MS, GEM_LAPS, GEM_LAP_FROM, GEM_PACKS, MAX_LEVEL, MILESTONES, NUMBER_UNITS, RAID_EVERY, RAID_FROM, RAID_HITS, RAID_STAYS, SPIN_COST, SPIN_PRIZES, canTake, coinPerSecond, coinRate, fleetIncome, getLapMs, getShipCost, goldForGems, lapGems, lapPay, pickOffer, pickVictim, rollBox, rollLoot, rollRaid, rollScout, spinCoins } from './src/constants/economy';
import { TurnPhone, useSideways } from './src/components/TurnPhone';
import Panel from './src/components/Panel';
import BoostMenu from './src/components/BoostMenu';
import DailyGrid from './src/components/DailyGrid';
import OtherTab from './src/components/OtherTab';
import AdminPanel from './src/components/AdminPanel';
import Banned from './src/components/Banned';
import { useStatus } from './src/utils/admin';
import { CloudAsk, CloudChecking, CloudConflict } from './src/components/CloudPanel';
import { forgetCloud, useCloud } from './src/utils/cloud';
import { useAutoUpdate } from './src/utils/update';
import { accountIdFromCredential, claimTab, deleteSave, endSession, keepStorage, loadSave, onTabLost, ownsTab, readSession, startSession, writeSave } from './src/utils/save';
import { deleteRanking, leaveRanking, useRanking } from './src/utils/ranking';
import { canVibrate, getAudioPrefs, play, setAudio } from './src/utils/sound';

// --- SABİT MATEMATİKLER ---
// Sabit altın ödülleri (çark, seviye atlama) filo büyüdükçe değersizleşmesin
const scaleCoins = (base, maxLevel) => Math.floor(base * Math.max(1, coinRate(maxLevel) / coinRate(5)));
// Oyun saati aralıkları (yalnızca oyun akarken işler)
const CHEST_EVERY = 30 * 1000;
const OFFER_EVERY = 3 * 60 * 1000; // denizaltı teklifi yan menüde belirir
const OFFER_STAYS = 40 * 1000; // ilgilenilmezse sessizce gider
const AWAY_SHOW = 30 * 60 * 1000; // daha kısa ayrılığın kazancı pencere açmadan, kısa bir yazıyla bildirilir
const spell = (ms) => { const m = Math.floor(ms / 60e3), h = Math.floor(m / 60); return [h && `${h} saat`, m % 60 && `${m % 60} dakika`].filter(Boolean).join(' '); };
const QUIZ_IDLE = 3 * 60 * 1000; // bu kadar süre hiç dokunulmazsa "Kaptan, orada mısın?" çıkar
// Elmasla altın: [elmas, kaç dakikalık kazanç]. Miktar filoyla büyür; elmas başına değeri 5x altın güçlendirmesiyle aynı tutuldu.
const GOLD_PACKS = [[5, 1, 'Bir Avuç Altın', 'altin'], [15, 3.5, 'Altın Yığını', 'kese'], [40, 10, 'Hazine Sandığı', 'sandik']];
const goldForMinutes = (minutes, maxLevel) => Math.floor(coinPerSecond(maxLevel) * 2.5 * 60 * minutes);
const getXpRequirement = (lvl) => Math.floor(200 * Math.pow(1.5, lvl - 1));

const BG_IMAGE = require('./assets/ocean_bg_v2.webp');
const SKIN_IMAGES = {
  mercan: BG_IMAGE,
  gunbatimi: require('./assets/temalar/gunbatimi.webp'),
  mehtap: require('./assets/temalar/mehtap.webp'),
  buzul: require('./assets/temalar/buzul.webp'),
  volkan: require('./assets/temalar/volkan.webp'),
  galaksi: require('./assets/temalar/galaksi.webp'),
  atlantis: require('./assets/temalar/atlantis.webp'),
  kutup: require('./assets/temalar/kutup.webp'),
  sakura: require('./assets/temalar/sakura.webp'),
  hayalet: require('./assets/temalar/hayalet.webp'),
  sonbahar: require('./assets/temalar/sonbahar.webp'),
  lavanta: require('./assets/temalar/lavanta.webp'),
  vaha: require('./assets/temalar/vaha.webp'),
  yagmur: require('./assets/temalar/yagmur.webp'),
};

const DAILY_REWARDS = [
  { day: 1, type: 'diamond', amount: 3, label: '3 💎' },
  { day: 2, type: 'speed_boost', duration: 120, label: '2 Dk x2 Hız' },
  { day: 3, type: 'coin_boost', duration: 60, label: '1 Dk 5x Altın' },
  { day: 4, type: 'diamond', amount: 5, label: '5 💎' },
  { day: 5, type: 'chest', count: 4, label: '4x Hediye Sandık' },
  { day: 6, type: 'diamond', amount: 8, label: '8 💎' },
  { day: 7, type: 'diamond', amount: 15, label: '15 💎 (Büyük Ödül)' },
  { day: 8, type: 'speed_boost', duration: 120, label: '2 Dk x2 Hız' },
  { day: 9, type: 'coin_boost', duration: 90, label: '90 Sn 5x Altın' },
  { day: 10, type: 'chest', count: 4, label: '4x Hediye Sandık' },
  { day: 11, type: 'diamond', amount: 10, label: '10 💎' },
  { day: 12, type: 'diamond', amount: 12, label: '12 💎' },
  { day: 13, type: 'speed_boost', duration: 180, label: '3 Dk x2 Hız' },
  { day: 14, type: 'chest', count: 6, label: '6x Hediye Sandık' },
  { day: 15, type: 'diamond', amount: 20, label: '20 💎' },
  { day: 16, type: 'coin_boost', duration: 120, label: '2 Dk 5x Altın' },
  { day: 17, type: 'diamond', amount: 15, label: '15 💎' },
  { day: 18, type: 'speed_boost', duration: 180, label: '3 Dk x2 Hız' },
  { day: 19, type: 'chest', count: 5, label: '5x Hediye Sandık' },
  { day: 20, type: 'diamond', amount: 25, label: '25 💎' },
  { day: 21, type: 'diamond', amount: 30, label: '30 💎' },
  { day: 22, type: 'coin_boost', duration: 180, label: '3 Dk 5x Altın' },
  { day: 23, type: 'speed_boost', duration: 240, label: '4 Dk x2 Hız' },
  { day: 24, type: 'chest', count: 6, label: '6x Hediye Sandık' },
  { day: 25, type: 'diamond', amount: 35, label: '35 💎' },
  { day: 26, type: 'coin_boost', duration: 300, label: '5 Dk 5x Altın' },
  { day: 27, type: 'speed_boost', duration: 300, label: '5 Dk x2 Hız' },
  { day: 28, type: 'diamond', amount: 40, label: '40 💎' },
  { day: 29, type: 'chest', count: 8, label: '8x Hediye Sandık' },
  { day: 30, type: 'diamond', amount: 50, label: '50 💎 (Aylık Ödül)' },
];

const SHIP_IMAGES = {
  1: require('./assets/ships/gemi_1.webp'),
  2: require('./assets/ships/gemi_2.webp'),
  3: require('./assets/ships/gemi_3.webp'),
  4: require('./assets/ships/gemi_4.webp'),
  5: require('./assets/ships/gemi_5.webp'),
  6: require('./assets/ships/gemi_6.webp'),
  7: require('./assets/ships/gemi_7.webp'),
  8: require('./assets/ships/gemi_8.webp'),
  9: require('./assets/ships/gemi_9.webp'),
  10: require('./assets/ships/gemi_10.webp'),
  11: require('./assets/ships/ship_11.webp'),
  12: require('./assets/ships/ship_12.webp'),
  13: require('./assets/ships/ship_13.webp'),
  14: require('./assets/ships/ship_14.webp'),
  15: require('./assets/ships/ship_15.webp'),
  16: require('./assets/ships/ship_16.webp'),
  17: require('./assets/ships/ship_17.webp'),
  18: require('./assets/ships/ship_18.webp'),
  19: require('./assets/ships/ship_19.webp'),
  20: require('./assets/ships/ship_20.webp'),
  21: require('./assets/ships/ship_21.webp'),
  22: require('./assets/ships/ship_22.webp'),
  23: require('./assets/ships/ship_23.webp'),
  24: require('./assets/ships/ship_24.webp'),
  25: require('./assets/ships/ship_25.webp'),
  26: require('./assets/ships/ship_26.webp'),
  27: require('./assets/ships/ship_27.webp'),
  28: require('./assets/ships/ship_28.webp'),
  29: require('./assets/ships/ship_29.webp'),
  30: require('./assets/ships/gemi_11.webp'),
  31: require('./assets/ships/ship_31.webp'),
  32: require('./assets/ships/ship_32.webp'),
  33: require('./assets/ships/ship_33.webp'),
  34: require('./assets/ships/ship_34.webp'),
  35: require('./assets/ships/gemi_12.webp'),
  36: require('./assets/ships/ship_36.webp'),
  37: require('./assets/ships/ship_37.webp'),
  38: require('./assets/ships/ship_38.webp'),
  39: require('./assets/ships/ship_39.webp'),
  40: require('./assets/ships/gemi_13.webp'),
  41: require('./assets/ships/ship_41.webp'),
  42: require('./assets/ships/ship_42.webp'),
  43: require('./assets/ships/ship_43.webp'),
  44: require('./assets/ships/ship_44.webp'),
  45: require('./assets/ships/gemi_14.webp'),
  46: require('./assets/ships/ship_46.webp'),
  47: require('./assets/ships/ship_47.webp'),
  48: require('./assets/ships/ship_48.webp'),
  49: require('./assets/ships/ship_49.webp'),
  50: require('./assets/ships/gemi_15.webp'),
  51: require('./assets/ships/ship_51.webp'),
  52: require('./assets/ships/ship_52.webp'),
  53: require('./assets/ships/ship_53.webp'),
  54: require('./assets/ships/ship_54.webp'),
  55: require('./assets/ships/ship_55.webp'),
  56: require('./assets/ships/ship_56.webp'),
  57: require('./assets/ships/ship_57.webp'),
  58: require('./assets/ships/ship_58.webp'),
  59: require('./assets/ships/ship_59.webp'),
  60: require('./assets/ships/ship_60.webp'),
  61: require('./assets/ships/ship_61.webp'),
  62: require('./assets/ships/ship_62.webp'),
  63: require('./assets/ships/ship_63.webp'),
  64: require('./assets/ships/ship_64.webp'),
  65: require('./assets/ships/ship_65.webp'),
  66: require('./assets/ships/ship_66.webp'),
  67: require('./assets/ships/ship_67.webp'),
  68: require('./assets/ships/ship_68.webp'),
  69: require('./assets/ships/ship_69.webp'),
  70: require('./assets/ships/ship_70.webp'),
  71: require('./assets/ships/ship_71.webp'),
  72: require('./assets/ships/ship_72.webp'),
  73: require('./assets/ships/ship_73.webp'),
  74: require('./assets/ships/ship_74.webp'),
  75: require('./assets/ships/ship_75.webp'),
  76: require('./assets/ships/ship_76.webp'),
  77: require('./assets/ships/ship_77.webp'),
  78: require('./assets/ships/ship_78.webp'),
  79: require('./assets/ships/ship_79.webp'),
  80: require('./assets/ships/ship_80.webp'),
  81: require('./assets/ships/ship_81.webp'),
  82: require('./assets/ships/ship_82.webp'),
  83: require('./assets/ships/ship_83.webp'),
  84: require('./assets/ships/ship_84.webp'),
  85: require('./assets/ships/ship_85.webp'),
  86: require('./assets/ships/ship_86.webp'),
  87: require('./assets/ships/ship_87.webp'),
  88: require('./assets/ships/ship_88.webp'),
  89: require('./assets/ships/ship_89.webp'),
  90: require('./assets/ships/ship_90.webp'),
  91: require('./assets/ships/ship_91.webp'),
  92: require('./assets/ships/ship_92.webp'),
  93: require('./assets/ships/ship_93.webp'),
  94: require('./assets/ships/ship_94.webp'),
  95: require('./assets/ships/ship_95.webp'),
  96: require('./assets/ships/ship_96.webp'),
  97: require('./assets/ships/ship_97.webp'),
  98: require('./assets/ships/ship_98.webp'),
  99: require('./assets/ships/ship_99.webp'),
  100: require('./assets/ships/ship_100.webp'),
  101: require('./assets/ships/ship_101.webp'),
  102: require('./assets/ships/ship_102.webp'),
  103: require('./assets/ships/ship_103.webp'),
  104: require('./assets/ships/ship_104.webp'),
  105: require('./assets/ships/ship_105.webp'),
  106: require('./assets/ships/ship_106.webp'),
  107: require('./assets/ships/ship_107.webp'),
  108: require('./assets/ships/ship_108.webp'),
  109: require('./assets/ships/ship_109.webp'),
  110: require('./assets/ships/ship_110.webp'),
  111: require('./assets/ships/ship_111.webp'),
  112: require('./assets/ships/ship_112.webp'),
  113: require('./assets/ships/ship_113.webp'),
  114: require('./assets/ships/ship_114.webp'),
  115: require('./assets/ships/ship_115.webp'),
  116: require('./assets/ships/ship_116.webp'),
  117: require('./assets/ships/ship_117.webp'),
  118: require('./assets/ships/ship_118.webp'),
  119: require('./assets/ships/ship_119.webp'),
  120: require('./assets/ships/ship_120.webp'),
  121: require('./assets/ships/ship_121.webp'),
  122: require('./assets/ships/ship_122.webp'),
  123: require('./assets/ships/ship_123.webp'),
  124: require('./assets/ships/ship_124.webp'),
  125: require('./assets/ships/ship_125.webp'),
  126: require('./assets/ships/ship_126.webp'),
  127: require('./assets/ships/ship_127.webp'),
  128: require('./assets/ships/ship_128.webp'),
  129: require('./assets/ships/ship_129.webp'),
  130: require('./assets/ships/ship_130.webp'),
  131: require('./assets/ships/ship_131.webp'),
  132: require('./assets/ships/ship_132.webp'),
  133: require('./assets/ships/ship_133.webp'),
  134: require('./assets/ships/ship_134.webp'),
  135: require('./assets/ships/ship_135.webp'),
  136: require('./assets/ships/ship_136.webp'),
  137: require('./assets/ships/ship_137.webp'),
  138: require('./assets/ships/ship_138.webp'),
  139: require('./assets/ships/ship_139.webp'),
  140: require('./assets/ships/ship_140.webp'),
  141: require('./assets/ships/ship_141.webp'),
  142: require('./assets/ships/ship_142.webp'),
  143: require('./assets/ships/ship_143.webp'),
  144: require('./assets/ships/ship_144.webp'),
  145: require('./assets/ships/ship_145.webp'),
  146: require('./assets/ships/ship_146.webp'),
  147: require('./assets/ships/ship_147.webp'),
  148: require('./assets/ships/ship_148.webp'),
  149: require('./assets/ships/ship_149.webp'),
  150: require('./assets/ships/ship_150.webp'),
  151: require('./assets/ships/ship_151.webp'),
  152: require('./assets/ships/ship_152.webp'),
  153: require('./assets/ships/ship_153.webp'),
  154: require('./assets/ships/ship_154.webp'),
  155: require('./assets/ships/ship_155.webp'),
  156: require('./assets/ships/ship_156.webp'),
  157: require('./assets/ships/ship_157.webp'),
  158: require('./assets/ships/ship_158.webp'),
  159: require('./assets/ships/ship_159.webp'),
  160: require('./assets/ships/ship_160.webp'),
  161: require('./assets/ships/ship_161.webp'),
  162: require('./assets/ships/ship_162.webp'),
  163: require('./assets/ships/ship_163.webp'),
  164: require('./assets/ships/ship_164.webp'),
  165: require('./assets/ships/ship_165.webp'),
  166: require('./assets/ships/ship_166.webp'),
  167: require('./assets/ships/ship_167.webp'),
  168: require('./assets/ships/ship_168.webp'),
  169: require('./assets/ships/ship_169.webp'),
  170: require('./assets/ships/ship_170.webp'),
  171: require('./assets/ships/ship_171.webp'),
  172: require('./assets/ships/ship_172.webp'),
  173: require('./assets/ships/ship_173.webp'),
  174: require('./assets/ships/ship_174.webp'),
  175: require('./assets/ships/ship_175.webp'),
  176: require('./assets/ships/ship_176.webp'),
  177: require('./assets/ships/ship_177.webp'),
  178: require('./assets/ships/ship_178.webp'),
  179: require('./assets/ships/ship_179.webp'),
  180: require('./assets/ships/ship_180.webp'),
  181: require('./assets/ships/ship_181.webp'),
  182: require('./assets/ships/ship_182.webp'),
  183: require('./assets/ships/ship_183.webp'),
  184: require('./assets/ships/ship_184.webp'),
  185: require('./assets/ships/ship_185.webp'),
  186: require('./assets/ships/ship_186.webp'),
  187: require('./assets/ships/ship_187.webp'),
  188: require('./assets/ships/ship_188.webp'),
  189: require('./assets/ships/ship_189.webp'),
  190: require('./assets/ships/ship_190.webp'),
  191: require('./assets/ships/ship_191.webp'),
  192: require('./assets/ships/ship_192.webp'),
  193: require('./assets/ships/ship_193.webp'),
  194: require('./assets/ships/ship_194.webp'),
  195: require('./assets/ships/ship_195.webp'),
  196: require('./assets/ships/ship_196.webp'),
  197: require('./assets/ships/ship_197.webp'),
  198: require('./assets/ships/ship_198.webp'),
  199: require('./assets/ships/ship_199.webp'),
  200: require('./assets/ships/ship_200.webp'),
};

const formatNumber = (num) => {
  let n = Number(num), u = 0;
  while (n >= 1000 && u < NUMBER_UNITS.length - 1) { n /= 1000; u++; }
  if (u === 0) return Math.floor(n).toString();
  const d = u === 1 ? (n < 100 ? 1 : 0) : n < 10 ? 2 : n < 100 ? 1 : 0; // en fazla 3 anlamlı hane
  return (Math.floor(n * 10 ** d) / 10 ** d).toFixed(d) + NUMBER_UNITS[u];
};
const formatGems = (n) => (n < 1e5 ? String(Math.floor(n)) : formatNumber(n)); // elmas tek tek sayılır: 1050, "1.0K" diye kısalmaz

const SWITCH = { trackColor: { false: '#46587a', true: '#1fae66' }, thumbColor: '#fff', activeThumbColor: '#fff' };
const BOOST_ON = ['#0b2f52', '#071d38']; // çalışan güçlendirmenin düğmesi: elmas yerine kalan süre yazar
const SHOP_AHEAD = 8; // markette görünen kilitli gemi sayısı; gerisinin resmi boşuna indirilmez
// Market açılınca listenin başı değil, oyuncunun en yüksek gemisi görünsün
const showRow = (el) => { if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); };

// Sayaç arttığında (yüklenirken değil) ses çalar
const useSoundOnRise = (value, name) => {
  const prev = useRef(value);
  useEffect(() => {
    if (value > prev.current) play(name);
    prev.current = value;
  }, [value]);
};

// isNarrow: ad sığmaz, isCompact: telefon (Ayarlar soldaki düğmede de olduğu için dişli gizlenir)
const Header = ({ look, isNarrow, isCompact, name, coins, diamonds, playerLevel, playerXp, onOpenProfile, onOpenSettings, onOpenGold, onOpenGems }) => {
  const xpNeeded = getXpRequirement(playerLevel);
  const progress = Math.min(100, (playerXp / xpNeeded) * 100);
  
  return (
    <LinearGradient colors={look.top} style={styles.topBar}>
      <View style={styles.headerLeft}>
        <TouchableOpacity style={styles.profileSection} onPress={onOpenProfile}>
          <View style={styles.shieldIcon}>
            <Ico n="amblem" s={46} />
            <View style={styles.levelBadgeMini}>
              <Text style={styles.levelBadgeMiniText}>{playerLevel}</Text>
            </View>
          </View>
          <View style={[styles.profileInfo, isNarrow && { display: 'none' }]}>
            <Text style={[styles.playerName, { maxWidth: 76, fontSize: name.length > 8 ? 11 : 14 }]} numberOfLines={1}>{name}</Text>
            <View style={styles.xpContainer}>
              <View style={styles.xpBarBg}>
                <View style={[styles.xpBarFill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.xpText}>{formatNumber(playerXp)}/{formatNumber(xpNeeded)} ({Math.floor(progress)}%)</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.headerRight}>
        <View style={[styles.currencyPill, isCompact && { marginLeft: 5 }]}>
          <Ico n="altin" s={22} style={{ marginRight: isCompact ? 3 : 5 }} />
          <Text style={[styles.coinText, isCompact && { marginRight: 5 }]}>{formatNumber(coins)}</Text>
          <TouchableOpacity style={styles.plusButton} onPress={onOpenGold} aria-label="Altın al"><Text style={styles.plusButtonText}>+</Text></TouchableOpacity>
        </View>
        
        <View style={[styles.currencyPill, isCompact && { marginLeft: 5 }]}>
          <Ico n="elmas" s={22} style={{ marginRight: isCompact ? 3 : 5 }} />
          <Text style={[styles.diamondText, isCompact && { marginRight: 5 }]}>{formatGems(diamonds)}</Text>
          <TouchableOpacity style={styles.plusButton} onPress={onOpenGems} aria-label="Elmas al"><Text style={styles.plusButtonText}>+</Text></TouchableOpacity>
        </View>
        
        {!isCompact && <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.headerIconButton} onPress={onOpenSettings} aria-label="Ayarlar">
            <Ico n="ayar" s={32} />
          </TouchableOpacity>
        </View>}
      </View>
    </LinearGradient>
  );
};

const LevelBadge = ({ level, isLocked }) => (
  <View style={[styles.badgeContainer, isLocked && { backgroundColor: '#555' }]}>
    <Text style={styles.badgeText}>{isLocked ? '🔒' : level}</Text>
  </View>
);

const TRACK_SHIP = { position: 'absolute', display: 'flex', width: 45, height: 45, alignItems: 'center', justifyContent: 'center', zIndex: 10, willChange: 'transform' };
const TrackShip = memo(({ ship, topLevel, onLap, onRecall, isSpeedBoost, isPaused }) => (
  <LapRunner lapMs={getLapMs(ship.level, topLevel)} isFast={isSpeedBoost} isPaused={isPaused} onLap={() => onLap(ship, lapPay(ship.level, topLevel))} style={TRACK_SHIP}>
    <TouchableOpacity activeOpacity={0.8} onPress={() => onRecall(ship.id)} style={styles.shipTouchArea}>
      <Image source={SHIP_IMAGES[ship.level]} style={styles.strictImage} />
      <LevelBadge level={ship.level} />
    </TouchableOpacity>
  </LapRunner>
));

const DraggableShip = ({ glow, ship, index, onDrop }) => (
  <Draggable onDrop={(at, back) => onDrop(at, index, ship, back)}>
    <View style={[styles.glowEffect, { shadowColor: glow }]} />
    <Image source={SHIP_IMAGES[ship.level]} style={styles.strictImage} />
    <LevelBadge level={ship.level} />
  </Draggable>
);

const GhostShip = ({ ship, onRecall }) => (
  <TouchableOpacity activeOpacity={0.5} onPress={() => onRecall(ship.id)} style={styles.ghostContainer}>
    <Image source={SHIP_IMAGES[ship.level]} style={[styles.strictImage, styles.ghostImage]} />
    <LevelBadge level={ship.level} />
  </TouchableOpacity>
);

const ChestCell = ({ cell, onOpen }) => <Chest onOpen={() => onOpen(cell.id)}><Ico n="sandik" s={50} /></Chest>;

const GridSystem = ({ look, grid, gridRef, handleDrop, handleRecallGhost, handleOpenChest }) => (
  <View style={styles.trackInner}>
    <View ref={gridRef} style={styles.gridContainer}>
      {grid.map((cell, index) => (
        <View key={index} style={styles.gridCellBg}>
          {cell ? (
            cell.isChest ? (
              <ChestCell cell={cell} onOpen={handleOpenChest} />
            ) : cell.isGhost ? (
              <GhostShip ship={cell} onRecall={handleRecallGhost} />
            ) : (
              <DraggableShip glow={look.glow} key={`${cell.id}_${cell.level}`} ship={cell} index={index} onDrop={handleDrop} />
            )
          ) : (
            <View style={[styles.emptySlot, { backgroundColor: look.slot[0], borderColor: look.slot[1] }]}>
               <Text style={[styles.emptyPlus, { color: look.slot[2] }]}>+</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  </View>
);

// memo: altın sayacı değişince pist ve ızgara yeniden çizilmez
// topLevel: filodaki en yüksek seviye; gemilerin hızı ona göre belirlenir (getLapMs)
const TrackSystem = memo(({ look, trackShips, topLevel, onLap, onRecall, trackRef, grid, gridRef, handleDrop, handleOpenChest, isSpeedBoost, isPaused }) => {
  return (
    <View ref={trackRef} style={styles.trackOuter}>
      <View style={[styles.dashedPath, { borderColor: look.path, shadowColor: look.glow }]} />
      
      <View style={styles.startArrows}>
        <Text style={[styles.arrowText, { color: look.arrow, textShadowColor: look.glow }]}>^</Text>
        <Text style={[styles.arrowText, { color: look.arrow, textShadowColor: look.glow }]}>^</Text>
        <Text style={[styles.arrowText, { color: look.arrow, textShadowColor: look.glow }]}>^</Text>
      </View>

      {trackShips.map(s => <TrackShip key={s.id} ship={s} topLevel={topLevel} onLap={onLap} onRecall={onRecall} isSpeedBoost={isSpeedBoost} isPaused={isPaused} />)}
      <GridSystem look={look} grid={grid} gridRef={gridRef} handleDrop={handleDrop} handleRecallGhost={onRecall} handleOpenChest={handleOpenChest} />
    </View>
  );
});

// Kayıtlar adrese bağlı olduğu için herkes aynı güvenli adreste oynar (www ve http yönlenir)
if (!__DEV__ && (window.location.hostname.startsWith('www.') || (window.location.protocol === 'http:' && window.location.hostname !== 'localhost'))) {
  window.location.replace(`https://${window.location.hostname.replace(/^www\./, '')}${window.location.pathname}`);
}

// Telefonda basılı tutunca (bilgisayarda sağ tıkta) tarayıcının resim menüsü açılmasın; yazı kutularında yapıştırma çalışsın
window.addEventListener('contextmenu', (e) => { if (!(e.target.closest && e.target.closest('input, textarea'))) e.preventDefault(); });

// Hesap değişince ya da çıkış yapılınca oyun ekranı baştan kurulur (key), böylece hesaplar birbirine karışmaz.
export default function App() {
  const [session, setSession] = useState(() => ({ key: 0, ...readSession() }));
  const open = (id, save) => setSession(s => ({ key: s.key + 1, id, save }));

  const handleGoogle = (id) => {
    const save = loadSave(id);
    if (!save) return false;
    startSession(id);
    open(id, save);
    return true;
  };
  const handleSignOut = () => {
    endSession();
    open(null, null);
  };

  return <GameScreen key={session.key} accountId={session.id} saved={session.save} onGoogle={handleGoogle} onSignOut={handleSignOut} onReload={(id) => open(id, loadSave(id))} />;
}

function GameScreen({ accountId, saved, onGoogle, onSignOut, onReload }) {
  const from = (key, fallback) => (saved && saved[key] !== undefined ? saved[key] : fallback);
  const { width, height } = useWindowDimensions();
  const appScale = Math.max(0.4, Math.min(1, width / 360, (height - 300) / 540));

  const [coins, setCoins] = useState(() => from('coins', 50));
  const [diamonds, setDiamonds] = useState(() => from('diamonds', 5)); 
  const [isSpeedBoost, setIsSpeedBoost] = useState(() => from('clock', {}).speedLeft > 0);
  const [isIncomeBoost, setIsIncomeBoost] = useState(() => from('clock', {}).incomeLeft > 0);

  const [offer, setOffer] = useState(null); // denizaltı teklifi
  const dealRef = useRef(null); // teklif hesabının güncel girdileri
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  const offerOpenRef = useRef(false);
  offerOpenRef.current = isOfferOpen;

  // --- OYUN SAATİ ---
  // Sekme arka plandayken, soru ya da giriş ekranı açıkken durur: gelir, sandık, denizaltı ve güçlendirme süreleri birlikte bekler.
  const isSideways = useSideways();
  const [isHidden, setIsHidden] = useState(AppState.currentState !== 'active');
  const [isQuizOpen, setIsQuizOpen] = useState(() => from('isQuizOpen', false));
  const [isSpinning, setIsSpinning] = useState(false);
  // { name, type: 'misafir' | 'google', id }  (id: kayıt anahtarı, yalnızca Google'da)
  const [player, setPlayer] = useState(() => (saved ? { name: saved.name, type: 'google', id: accountId } : null));
  const [authView, setAuthView] = useState(null); // oyun içinden açılınca: 'menu' | 'nick'
  const isAuthOpen = !player || authView !== null;
  const playerName = player ? player.name : 'Kaptan';
  const [isTakenOver, setIsTakenOver] = useState(false); // aynı hesap başka sekmede açıldı
  const snapshotRef = useRef(null); // o anki kayıt: { id, data }; yalnızca Google ile girenlerde
  const cloud = useCloud({
    id: player && player.type === 'google' ? player.id : null,
    active: !isTakenOver,
    getData: () => (snapshotRef.current ? JSON.parse(JSON.stringify(snapshotRef.current.data)) : null),
    onLoad: onReload,
    onOff: () => toast('Cihazlar arası kayıt kapalı. İlerlemen yalnızca bu cihazda.'),
  });
  const [isCloudAsking, setIsCloudAsking] = useState(false);
  const [firstView] = useState(() => (!saved && hasReturned() ? 'login' : 'menu')); // Google'dan tam sayfa dönüldüyse giriş orada tamamlanır
  const [isLoginLater, setIsLoginLater] = useState(false); // oturumu düşen cihaz: "şimdi değil" dendi
  const isCloudOpen = !isAuthOpen && !isTakenOver && (isCloudAsking || !cloud.asked || (cloud.status === 'login' && !isLoginLater));
  const status = useStatus(player && player.type === 'google' ? player.id : null); // yönetici işlemleri: yasak, ad, elmas
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const isPaused = status.yasak || isHidden || isSideways || isQuizOpen || isAuthOpen || isTakenOver || isCloudOpen || ['checking', 'conflict', 'taken'].includes(cloud.status);
  const pausedRef = useRef(false);
  pausedRef.current = isPaused;
  const spinningRef = useRef(false);
  spinningRef.current = isSpinning;
  const clock = useRef({ chest: 0, submarine: 60 * 1000, offerLeft: 0, quiz: 0, speedLeft: 0, incomeLeft: 0, owedChests: 0, owedWait: 0, owedShips: [], gemHeat: 0, gemLaps: 0, played: 0, raid: 0, scout: 0, scoutOut: 0, scoutGems: 0, tax: 0, boss: 5 * 60e3, calm: 0, seen: from('clock', {}).last || Date.now(), ...from('clock', {}), quiz: 0, last: Date.now() }).current;
  // seen: oyunun en son aktığı an. Sayfa kapalıyken, arka plandayken ya da soru açıkken ilerlemez; aradaki süre "sen yokken kazanç" olur.
  const [away, setAway] = useState(null); // { ms, gold }
  const liveRef = useRef({}); // oyun saatinin okuduğu güncel değerler
  const [raid, setRaid] = useState(null); // { isFleet, max, ships: [{ hp, end, loot }] }
  const raidRef = useRef(null);
  raidRef.current = raid;
  const [visitor, setVisitor] = useState(null); // { who: 'kasif' | 'bol' | 'az' | 'kaptan' | 'melih', gems }
  const visitorRef = useRef(null);
  visitorRef.current = visitor;

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') pausedRef.current = true;
      setIsHidden(s !== 'active');
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const dt = Math.min(1000, now - clock.last); // bilgisayar uykudan dönerse geçen süre sayılmaz
      clock.last = now;
      if (pausedRef.current) return;
      const missed = now - clock.seen, live = liveRef.current;
      clock.seen = now;
      const gold = Math.floor(awayGold(live.levels, missed, live.bonus) * awayBoost(itemsRef.current) * perksRef.current.away);
      if (gold > 0) {
        setCoins(c => c + gold);
        if (missed >= AWAY_SHOW) setAway({ ms: missed, gold }); else toast(`Sen yokken filon ${formatNumber(gold)} altın kazandı.`, 'altin');
      }
      clock.played += dt;
      // Baskın ve ziyaretçiler: aynı anda tek olay; açık pencere varken beklerler. clock.scoutGems: kaşifin getireceği elmas (yoldayken)
      if (!live.isGuide) {
        if (live.topLevel >= RAID_FROM) clock.raid += dt;
        if (live.topLevel >= SCOUT_FROM) clock.scout += dt;
        if (live.topLevel >= TAX_FROM) clock.tax += dt;
        if (live.topLevel >= BOSS_FROM) clock.boss += dt; // 5. dakikadan başlar: kaptanın haracıyla aynı ana denk gelmesin
        if (clock.scoutGems) clock.scoutOut -= dt;
        if (live.isBusy) { /* pencere kapanınca sürer */ }
        else if (raidRef.current) { if (raidRef.current.ships.some(s => !s.end) && (clock.raidLeft -= dt) <= 0) live.endRaid(); else if (raidRef.current.boss) live.turnBoss(); }
        else if (visitorRef.current) { if ((clock.visitLeft -= dt) <= 0) live.refuseVisitor(); }
        else if ((clock.calm = Math.max(0, clock.calm - dt)) > 0) { /* olaylar üst üste binmesin */ }
        else if (clock.scoutGems && clock.scoutOut <= 0) {
          const gems = clock.scoutGems;
          clock.scoutGems = 0;
          setDiamonds(d => d + gems);
          live.meet({ who: gems > SCOUT_COST ? 'bol' : 'az', gems });
        } else if (clock.boss >= BOSS_EVERY) live.meet({ who: 'melih', gems: BOSS_GEMS + perksRef.current.boss }); // sayaç savaş bitince sıfırlanır: sayfayı yenileyen kaçamaz
        else if (clock.tax >= TAX_EVERY) { clock.tax = 0; live.meet({ who: 'kaptan', gems: TAX_COST }); }
        else if (clock.scout >= SCOUT_EVERY && !clock.scoutGems && live.diamonds >= SCOUT_COST) { clock.scout = 0; live.meet({ who: 'kasif', gems: SCOUT_COST }); }
        else if (clock.raid >= RAID_EVERY) live.startRaid(false);
      }
      clock.gemHeat = Math.max(0, clock.gemHeat - dt / GEM_COOL_MS); // altınla alınan elmasın yükselen fiyatı oynadıkça iner

      if (clock.speedLeft > 0 && (clock.speedLeft -= dt) <= 0) { clock.speedLeft = 0; setIsSpeedBoost(false); }
      if (clock.incomeLeft > 0 && (clock.incomeLeft -= dt) <= 0) { clock.incomeLeft = 0; setIsIncomeBoost(false); }
      // Çarktan ve günlük sandıktan çıkan gemiler sıraya girer, boş yere iner
      if (clock.owedShips.length > 0 && freeSlotsRef.current > 0) {
        const level = clock.owedShips.shift();
        freeSlotsRef.current -= 1;
        setGrid(prev => {
          const i = prev.indexOf(null);
          return i < 0 ? prev : prev.map((v, k) => (k === i ? { id: Date.now().toString() + Math.random(), level } : v));
        });
      }
      if ((clock.chest += dt) >= CHEST_EVERY * chestSpeed(itemsRef.current) * perksRef.current.chest) { clock.chest = 0; dropChest(); }
      // Izgaraya sığmayan hediye sandıkları yer açıldıkça iner
      if (clock.owedChests > 0 && (clock.owedWait += dt) >= 3000 && freeSlotsRef.current > 0) { clock.owedWait = 0; clock.owedChests -= 1; dropChest(3); }
      if (clock.offerLeft > 0) {
        if (!offerOpenRef.current && (clock.offerLeft -= dt) <= 0) { clock.offerLeft = 0; setOffer(null); }
      } else if (!live.isGuide && (clock.submarine += dt) >= OFFER_EVERY) { clock.submarine = 0; clock.offerLeft = OFFER_STAYS; const next = pickOffer(dealRef.current, clock.lastOffer); clock.lastOffer = next.title; setOffer(next); play('sonar'); }
      if ((clock.quiz += dt) >= QUIZ_IDLE && !spinningRef.current && !unlockRef.current) { clock.quiz = 0; setIsQuizOpen(true); }
    }, 500);
    // Fare kıpırtısı sayılmaz: gemiler imlecin altından geçince tarayıcı kendiliğinden hareket olayı üretebilir
    const touched = () => { clock.quiz = 0; };
    const signs = ['pointerdown', 'keydown', 'wheel', 'visibilitychange'];
    signs.forEach((e) => document.addEventListener(e, touched, { capture: true, passive: true }));
    return () => { clearInterval(timer); signs.forEach((e) => document.removeEventListener(e, touched, { capture: true })); };
  }, []);

  // Görev sayaçları
  const [stats, setStats] = useState(() => ({ merges: 0, spins: 0, boosts: 0, deals: 0, fleet: 0, track: 0, dailies: 0, spent: 0, exchange: 0, combo: 0, income: 0, floor: 0, bigMerge: 0, hugeMerge: 0, lapGems: 0, raids: 0, boss: 0, marti: 0, ...from('stats', {}) }));
  const bump = (key, n = 1) => setStats(s => ({ ...s, [key]: s[key] + n }));
  const countMerge = (level) => { bump('merges'); if (level >= BIG_LEVEL) bump('bigMerge'); if (level >= HUGE_LEVEL) bump('hugeMerge'); }; // level: birleşen gemilerin seviyesi
  const spendGems = (n) => { setDiamonds(d => d - n); bump('spent', n); };

  // Süreler üst üste eklenir
  const addSpeedBoost = (ms) => { clock.speedLeft += ms * boostLength(itemsRef.current) * perksRef.current.boost; setIsSpeedBoost(true); bump('boosts'); };
  const addIncomeBoost = (ms) => { clock.incomeLeft += ms * boostLength(itemsRef.current) * perksRef.current.boost; setIsIncomeBoost(true); bump('boosts'); };

  const dropChest = (below = 5) => {
    setGrid(prev => {
      const emptyIdxs = prev.map((v, i) => v === null ? i : -1).filter(i => i !== -1);
      if (emptyIdxs.length === 0) return prev;
      const ng = [...prev];
      ng[emptyIdxs[Math.floor(Math.random() * emptyIdxs.length)]] = { id: Date.now().toString() + Math.random(), isChest: true, level: Math.max(1, maxLevelRef.current - below + chestLevel(itemsRef.current)) };
      return ng;
    });
  };

  const closeOffer = () => {
    clock.offerLeft = 0;
    setIsOfferOpen(false);
    setOffer(null);
  };

  const acceptOffer = () => {
    if (!offer || !canTake(offer, dealRef.current)) return;
    if (offer.gold) setCoins(c => c - offer.gold); else spendGems(offer.cost);
    if (offer.gems) { setDiamonds(d => d + offer.gems); clock.gemHeat += offer.gems; bump('exchange', offer.gems); }
    bump('deals');
    if (offer.slots) {
      setGrid(prev => {
        let left = offer.slots;
        return prev.map(v => (v === null && left-- > 0 ? { id: Date.now().toString() + Math.random(), ...offer.cell } : v));
      });
    }
    if (offer.income) addIncomeBoost(offer.income);
    if (offer.speed) addSpeedBoost(offer.speed);
    play('reward');
    closeOffer();
  };

  const [playerLevel, setPlayerLevel] = useState(() => from('playerLevel', 1));

  const [playerXp, setPlayerXp] = useState(() => from('playerXp', 0));
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => from('soundEnabled', getAudioPrefs().soundEnabled));
  const [soundVolume, setSoundVolume] = useState(() => from('soundVolume', getAudioPrefs().soundVolume));
  const [musicEnabled, setMusicEnabled] = useState(() => from('musicEnabled', getAudioPrefs().musicEnabled));
  const [musicVolume, setMusicVolume] = useState(() => from('musicVolume', getAudioPrefs().musicVolume));
  const [vibrationEnabled, setVibrationEnabled] = useState(() => from('vibrationEnabled', getAudioPrefs().vibrationEnabled));
  useEffect(() => {
    setAudio({ soundEnabled, soundVolume, musicEnabled, musicVolume, vibrationEnabled });
  }, [soundEnabled, soundVolume, musicEnabled, musicVolume, vibrationEnabled]);
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const f = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);
  const toggleFullscreen = () => {
    const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    p.catch(() => toast('Tarayıcın tam ekrana izin vermedi.'));
  };
  const [registerDate, setRegisterDate] = useState(() => from('registerDate', new Date().toLocaleDateString('tr-TR')));
  const [totalEarnedCoins, setTotalEarnedCoins] = useState(() => from('totalEarnedCoins', 50));
  
  const [chestsOpened, setChestsOpened] = useState(() => from('chestsOpened', 0));
  const [shipsBought, setShipsBought] = useState(() => from('shipsBought', 0));

  const [isDailyOpen, setIsDailyOpen] = useState(false);
  const [currentDailyDay, setCurrentDailyDay] = useState(() => from('currentDailyDay', 1));
  const [lastClaimTime, setLastClaimTime] = useState(() => from('lastClaimTime', null));
  const [timeRemainingStr, setTimeRemainingStr] = useState(() => (lastClaimTime && Date.now() < lastClaimTime + 24 * 60 * 60 * 1000 ? '...' : 'ALINABİLİR'));

  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);

  const [daily, setDaily] = useState(() => from('gunluk', null)); // günlük görevler: { day, base, gold, given, boxes }
  const [claimedStages, setClaimedStages] = useState(() => from('claimedStages', {})); // görev anahtarı -> alınan aşama sayısı

  const [purchaseCounts, setPurchaseCounts] = useState(() => from('purchaseCounts', {})); 
  const [grid, setGrid] = useState(() => from('grid', Array(10).fill(null)));
  const [trackShips, setTrackShips] = useState(() => from('trackShips', []));
  const [topLevel, setTopLevel] = useState(() => from('topLevel', [...grid, ...trackShips].reduce((m, s) => Math.max(m, (s && Number(s.level)) || 1), 1))); // şimdiye kadar ulaşılan en yüksek seviye
  const [unlockedLevel, setUnlockedLevel] = useState(null); // animasyonu oynayan yeni seviye
  const unlockRef = useRef(null);
  unlockRef.current = unlockedLevel;
  const [items, setItems] = useState(() => from('items', [])); // çarktan çıkan hazineler
  const itemsRef = useRef(items);
  itemsRef.current = items;
  // Deniz temaları (skins.js): avantajları alınınca kalıcı, skin yalnızca görünümü seçer
  const [skins, setSkins] = useState(() => from('temalar', []));
  const [skin, setSkin] = useState(() => skinOf(from('tema', DEFAULT_SKIN)).key);
  const [trying, setTrying] = useState(null); // mağazada önizlenen tema; kaydedilmez, avantajı işlemez
  const view = trying || skin;
  const look = LOOKS[view];
  const [port, setPort] = useState(() => from('liman', {})); // liman binalarının kademeleri (harbor.js)
  const [title, setTitle] = useState(() => from('unvan', null)); // seçili unvan (titles.js)
  const [isPortOpen, setIsPortOpen] = useState(false);
  const [isTitlesOpen, setIsTitlesOpen] = useState(false);
  const perks = useMemo(() => perksOf(skins, harborPerks(port)), [skins, port]);
  const perksRef = useRef(perks);
  perksRef.current = perks;
  const goldBonus = itemBonus(items) + perks.bonus; // yüzde
  const spinCost = perks.spin || SPIN_COST;
  const gemLaps = perks.laps || GEM_LAPS;
  const [isThemesOpen, setIsThemesOpen] = useState(false);
  const [isRepaid, setIsRepaid] = useState(() => !saved || from('telafi', false)); // eski kayıtlara bir kez verilen elmas (veteranGems)
  const [knowsLaps, setKnowsLaps] = useState(() => from('turBilgi', false)); // elmas turu tanıtım kartını gördü mü
  const [keys, setKeys] = useState(() => from('hazineHakki', 0)); // henüz çevrilmemiş hazine çarkı
  const [boxes, setBoxes] = useState(() => from('sandikHakki', 0)); // henüz açılmamış çark sandığı
  const [album, setAlbum] = useState(() => from('album', [])); // ödülü alınan temalar
  const [isAlbumOpen, setIsAlbumOpen] = useState(false);
  const [milestones, setMilestones] = useState(() => from('odul', [])); // elması verilen büyük seviyeler (economy.js MILESTONES)
  // Yöneticinin verdiği elmas toplamından bu kayda işlenen kısım. Elmasla aynı kayıtta durur: kayıt geri dönse de iki kez eklenmez.
  const [gift, setGift] = useState(() => from('hediye', null));
  const giftRef = useRef(gift);
  const canReceive = !isAuthOpen && !isTakenOver && !status.yasak && !['checking', 'conflict', 'taken'].includes(cloud.status);
  useEffect(() => {
    if (!canReceive) return;
    if (status.ad && player.name !== status.ad) {
      setPlayer(p => ({ ...p, name: status.ad }));
      toast(`Yönetici kaptan adını ${status.ad} yaptı.`);
    }
    const total = status.hediye;
    if (!total) return;
    const old = giftRef.current;
    const diff = total.elmas - (old && old.no === total.no ? old.elmas : 0);
    if (!diff && old && old.no === total.no) return;
    giftRef.current = total;
    setGift(total);
    if (!diff) return;
    setDiamonds(d => Math.max(0, d + diff));
    if (diff > 0) play('reward');
    toast(diff > 0 ? `Yöneticiden ${diff} elmas geldi!` : `Yönetici ${-diff} elmasını geri aldı.`, 'elmas');
  }, [status, canReceive]);
  const rename = () => {
    if (status.ad) toast('Kaptan adını yönetici belirledi, değiştirilemez.');
    else setAuthView('nick');
  };
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isGoldOpen, setIsGoldOpen] = useState(false);
  const freeSlots = grid.filter(v => v === null).length;
  const [isGemOpen, setIsGemOpen] = useState(false);
  const freeSlotsRef = useRef(0);
  freeSlotsRef.current = freeSlots;

  // --- KAYIT --- yalnızca Google ile girenler için; her 5 saniyede ve sayfa gizlenirken/kapanırken yazılır
  const [saveFailed, setSaveFailed] = useState(false);
  snapshotRef.current = player && player.type === 'google' ? {
    id: player.id,
    data: { name: player.name, stats, clock, coins, diamonds, playerLevel, playerXp, soundEnabled, soundVolume, musicEnabled, musicVolume, vibrationEnabled, topLevel, registerDate, totalEarnedCoins, chestsOpened, shipsBought, currentDailyDay, lastClaimTime, claimedStages, purchaseCounts, items, temalar: skins, tema: skin, liman: port, unvan: title, telafi: isRepaid, turBilgi: knowsLaps, hazineHakki: keys, sandikHakki: boxes, album, odul: milestones, gunluk: daily, hediye: gift, grid, trackShips, isQuizOpen },
  } : null;
  const persist = () => {
    const s = snapshotRef.current;
    if (!s) return;
    if (!ownsTab()) { setIsTakenOver(true); return; }
    setSaveFailed(!writeSave(s.id, s.data));
  };
  useEffect(() => {
    if (!player || player.type !== 'google') return;
    startSession(player.id);
    claimTab();
    keepStorage();
    persist();
    const offTabLost = onTabLost(() => setIsTakenOver(true));
    const timer = setInterval(() => { if (!document.hidden) persist(); }, 5000);
    const onHide = () => { if (document.hidden) persist(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', persist);
    return () => {
      clearInterval(timer);
      offTabLost();
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', persist);
    };
  }, [player]);

  useSoundOnRise(stats.merges, 'merge');
  useSoundOnRise(shipsBought, 'buy');
  useSoundOnRise(chestsOpened, 'chest');
  useSoundOnRise(trackShips.length, 'splash');
  useSoundOnRise(playerLevel, 'levelup');

  const signOut = async () => {
    persist();
    await cloud.signOut();
    leaveRanking(player.id);
    onSignOut();
  };
  const toggleCloud = async (isOn) => {
    if (isOn) { setIsSettingsOpen(false); setIsCloudAsking(true); return; }
    toast(await cloud.disable() ? 'Sunucudaki kopya silindi. İlerlemen bu cihazda duruyor.' : 'Kapatılamadı. Bağlantını kontrol et ya da çıkıp yeniden gir.');
  };
  const [confirmDelete, setConfirmDelete] = useState(false);
  const deleteAccount = async () => {
    const s = snapshotRef.current;
    if (s && !((cloud.status === 'off' || await cloud.disable()) && await deleteRanking(s.id))) {
      play('error');
      toast('Sunucudaki kaydın silinemedi. Bağlantını kontrol et ya da çıkıp yeniden giriş yaptıktan sonra dene.');
      return;
    }
    snapshotRef.current = null; // silinen kayıt tekrar yazılmasın
    if (s) { deleteSave(s.id); forgetCloud(s.id); }
    onSignOut();
  };
  
  const gridRef = useRef(); 
  const trackRef = useRef();

  const maxLevel = useMemo(() => {
    let max = 1;
    grid.forEach(s => { if (s && s.level && Number(s.level) > max) max = Number(s.level); });
    trackShips.forEach(s => { if (s.level && Number(s.level) > max) max = Number(s.level); });
    return max;
  }, [grid, trackShips]);

  const maxLevelRef = useRef(1);
  useEffect(() => { maxLevelRef.current = maxLevel; }, [maxLevel]);
  useEffect(() => {
    if (maxLevel <= topLevel) return;
    setTopLevel(maxLevel);
    setUnlockedLevel(maxLevel);
  }, [maxLevel]);

  const ranking = useRanking({
    active: !!player && !isTakenOver && !status.yasak && cloud.status !== 'taken',
    account: player && player.type === 'google' ? player.id : null,
    name: playerName,
    title,
    score: Math.floor(totalEarnedCoins),
    open: isLeaderboardOpen,
  });

  // Elmasın altın fiyatı ve denizaltı teklifleri filonun kazancına göre belirlenir
  const income = fleetIncome(grid.filter(s => s && !s.isChest).map(s => s.level), topLevel, goldBonus);
  dealRef.current = { maxLevel, income, purchaseCounts, gemHeat: clock.gemHeat, coins, diamonds, freeSlots, marketRate: marketRate(items) * perks.market };
  const shipCost = (level) => Math.floor(getShipCost(level, purchaseCounts[level] || 0) * marketRate(items) * perks.market);

  const quickBuyLevel = maxLevel < 5 ? 1 : maxLevel - 4;
  const quickBuyCost = shipCost(quickBuyLevel);
  const canAffordQuick = coins >= quickBuyCost;

  const [isSpinOpen, setIsSpinOpen] = useState(false);
  const [wheel, setWheel] = useState('cark'); // çark penceresinde görünen: 'cark', 'hazine' (hazine çarkı) ya da 'sandik' (çark sandığı)
  const nextWheel = keys > 0 ? 'hazine' : boxes > 0 ? 'sandik' : 'cark';
  const spinCount = useRef(1); // son çevirişte kaç kez peş peşe döndü
  const openWheel = () => { setWheel(nextWheel); setIsSpinOpen(true); };
  // Hazine ya da sandık dilimi gelince ödül bir an görünür, sonra hazine çarkı ya da sandık açılır
  useEffect(() => {
    if (!isSpinOpen || wheel !== 'cark' || isSpinning || nextWheel === 'cark') return;
    const timer = setTimeout(() => { play('reward'); setWheel(nextWheel); }, spinCount.current > 1 ? 2600 : isSkipOn() ? 900 : 1700); // beşlinin sonuçları okunabilsin
    return () => clearTimeout(timer);
  }, [isSpinOpen, wheel, isSpinning, nextWheel]);

  const [isBoostMenuOpen, setIsBoostMenuOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const isPanelOpen = isAdminOpen || isShopOpen || isGoldOpen || isGemOpen || isSettingsOpen || isProfileOpen || isDailyOpen || isLeaderboardOpen || isSpinOpen || isBoostMenuOpen || isOfferOpen || isAlbumOpen || isThemesOpen || isPortOpen || isTitlesOpen || isShareOpen || away !== null;

  // İlk giriş rehberi yalnızca hiç birleştirme yapmamış yeni oyuncuya
  const [isGuide, setIsGuide] = useState(() => !isGuideSeen() && topLevel === 1 && stats.merges === 0);
  const guide = isGuide && !isAuthOpen ? guideStep({ grid, tracked: trackShips.length > 0 || stats.track > 0, bought: shipsBought > 0, merges: stats.merges, chests: chestsOpened, canAfford: canAffordQuick }) : null;
  const endGuide = () => { markGuideSeen(); setIsGuide(false); };
  const isWaitingChest = !!guide && guide.no === 3 && chestsOpened === 0;
  useEffect(() => { if (isWaitingChest) clock.chest = Math.max(clock.chest, CHEST_EVERY - 4000); }, [isWaitingChest]); // yeni oyuncu ilk sandığı beklemesin

  liveRef.current = { levels: grid.filter(s => s && !s.isChest).map(s => Number(s.level)), bonus: goldBonus, topLevel, isGuide, diamonds, isBusy: isPanelOpen || unlockedLevel !== null };

  const hasWarned = useRef(false);
  const [sunk, setSunk] = useState(null); // korsanların batırdığı gemi: { index, level, key }
  const startRaid = (isFleet) => {
    const count = isFleet ? FLEET_SHIPS[Math.floor(Math.random() * FLEET_SHIPS.length)] : 1, max = isFleet ? FLEET_HITS : RAID_HITS;
    if (!isFleet) clock.raid = 0;
    clock.raidLeft = isFleet ? FLEET_STAYS : RAID_STAYS;
    raidRef.current = { isFleet, max, ships: Array.from({ length: count }, () => ({ hp: max, end: null })) };
    setRaid(raidRef.current);
    play('korsan');
    if (isFleet) toast('Korsan filosu saldırıyor! Vur, yoksa altınını çalar, gemini batırırlar.', 'korsan');
    else if (!stats.raids || !hasWarned.current) toast(isShielded(items) ? 'Korsan baskını! Batırmak için gemisine dokun.' : 'Korsan baskını! Gemisine dokun, hiç vurmazsan bir gemini batırır.', 'korsan');
    hasWarned.current = true;
  };
  const startBoss = () => {
    clock.raidLeft = BOSS_STAYS;
    raidRef.current = { isFleet: false, boss: { ...bossTurn(BOSS_STAYS), getLeft: () => clock.raidLeft }, max: BOSS_HITS, ships: [{ hp: BOSS_HITS, end: null }] };
    setRaid(raidRef.current);
    play('korsan');
    toast('Hızlı vur! Altın kalkanı kalkıkken vuruşların işlemez.', 'melih');
  };
  const turnBoss = () => {
    const r = raidRef.current, next = bossTurn(clock.raidLeft);
    if (next.isGuarded === r.boss.isGuarded && next.spot === r.boss.spot) return;
    raidRef.current = { ...r, boss: { ...r.boss, ...next } };
    setRaid(raidRef.current);
  };
  const giveLoot = (prize) => {
    if (prize.type === 'coin') {
      const gold = Math.floor(income * prize.seconds * perks.loot);
      setCoins(c => c + gold);
      setTotalEarnedCoins(c => c + gold);
      return { icon: 'altin', text: `+${formatNumber(gold)}`, name: 'altın' };
    }
    if (prize.type === 'diamond') { setDiamonds(d => d + prize.val); return { icon: 'elmas', text: `+${prize.val}`, name: 'elmas' }; }
    clock.owedChests += 1;
    clock.owedWait = 3000;
    return { icon: 'sandik', text: 'Sandık' };
  };
  const hitRaid = (i) => {
    const r = raidRef.current, ship = r && r.ships[i];
    if (!ship || ship.end || pausedRef.current) return;
    if (r.boss && r.boss.isGuarded) { play('kalkan'); return; }
    const hp = Math.max(0, ship.hp - (r.boss ? bossPower(items) : hitPower(items)));
    const loot = hp > 0 ? null : giveLoot(r.boss ? { type: 'diamond', val: BOSS_GEMS + perks.boss } : r.isFleet ? rollLoot() : rollRaid());
    raidRef.current = { ...r, ships: r.ships.map((s, k) => (k === i ? { hp, end: hp > 0 ? null : 'batti', loot: r.isFleet || r.boss ? loot : null } : s)) }; // hızlı dokunuşlar ekran yenilenmeden de sayılsın
    setRaid(raidRef.current);
    play('top');
    if (hp > 0) return;
    bump('raids');
    play('win');
    if (r.boss) { clock.boss = 0; bump('boss'); toast(`Korsan Melih Tuğra'yı yendin! ${BOSS_GEMS + perks.boss} elmas senin.`, 'melih'); }
    else if (r.isFleet) { if (raidRef.current.ships.every(s => s.end)) toast('Korsan filosu battı, ganimet senin!', 'korsan'); }
    else if (loot.icon === 'sandik') toast(freeSlots > 0 ? 'Korsan battı: sandığı senin!' : 'Korsan battı. Sandığı yer açılınca inecek.', 'sandik');
    else toast(`Korsan battı: ${loot.text} ${loot.name}`, loot.icon);
  };
  // Hiç vurulmayan korsanlar bir gemi batırır (en yüksek seviyedekiler asla). Batan geminin seviyesi ya da null
  const sinkShip = () => {
    const victim = isShielded(items) ? null : pickVictim(grid.filter(s => s && !s.isChest));
    if (!victim) return null;
    setSunk({ index: grid.findIndex(s => s && s.id === victim.id), level: Number(victim.level), key: victim.id });
    setTimeout(() => setTrackShips(ts => ts.filter(s => s.id !== victim.id || s.level !== victim.level)), 0); // piste o anda gönderilen gemi de listeye girmiş olsun
    setGrid(prev => prev.map(s => (s && s.id === victim.id && s.level === victim.level ? null : s)));
    return Number(victim.level);
  };
  // Süre doldu: kalan gemiler kaçar. Filonun kaçan her gemisi eldeki altından küçük bir pay çalar; sıralama puanı düşmez.
  const endRaid = () => {
    const r = raidRef.current, left = r.ships.filter(s => !s.end).length;
    raidRef.current = { ...r, ships: r.ships.map(s => (s.end ? s : { ...s, end: 'kacti' })) };
    setRaid(raidRef.current);
    const lost = r.boss || r.ships.every(s => !s.end && s.hp === r.max) ? sinkShip() : null;
    if (r.boss) {
      clock.boss = 0;
      const hasGems = diamonds >= BOSS_TAKES, gold = hasGems ? 0 : Math.floor(coins * BOSS_STEAL);
      if (hasGems) setDiamonds(d => Math.max(0, d - BOSS_TAKES)); else setCoins(c => Math.max(0, c - gold));
      play('error');
      toast(`Melih Tuğra kazandı: ${lost ? `Seviye ${lost} gemini batırdı, ` : ''}${hasGems ? `${BOSS_TAKES} elmasını` : `${formatNumber(gold)} altınını`} aldı.`, 'melih');
      return;
    }
    if (!r.isFleet) {
      if (lost) { play('error'); toast(`Korsana hiç vurmadın: Seviye ${lost} gemini batırıp kaçtı.`, 'korsan'); }
      return;
    }
    const stolen = Math.floor(coins * FLEET_STEAL * left);
    setCoins(c => Math.max(0, c - stolen));
    play('error');
    toast(lost ? `Korsanlar Seviye ${lost} gemini batırdı, ${formatNumber(stolen)} altınla kaçtı.` : `${left} korsan gemisi ${formatNumber(stolen)} altınla kaçtı.`, lost ? 'korsan' : 'altin');
  };

  const meet = (v) => { clock.visitLeft = v.who === 'melih' ? BOSS_WAIT : VISIT_STAYS; setVisitor(v); play(v.who === 'kaptan' || v.who === 'melih' ? 'korsan' : v.who === 'kasif' ? 'sonar' : 'reward'); };
  // Kart hemen kapanır: çift dokunuş iki kez elmas almasın
  const dismiss = () => { const v = visitorRef.current; visitorRef.current = null; setVisitor(null); clock.calm = EVENT_GAP; return v; };
  const giveVisitor = () => {
    const v = visitorRef.current;
    if (!v || diamonds < v.gems) return;
    dismiss();
    if (v.who === 'kasif') {
      setDiamonds(d => d - v.gems); // borç: "elmas harca" görevine sayılmaz
      clock.scoutGems = rollScout() + scoutExtra(items);
      clock.scoutOut = SCOUT_OUT;
      toast('Keşifçi Oruçhan yola çıktı. 2 dakikaya döner.', 'kasif');
    } else {
      spendGems(v.gems);
      toast('Korsan kaptan haracını aldı ve gitti.', 'kaptan');
    }
  };
  const refuseVisitor = () => { const v = dismiss(); if (v && v.who === 'kaptan') startRaid(true); else if (v && v.who === 'melih') startBoss(); };
  Object.assign(liveRef.current, { startRaid, endRaid, turnBoss, meet, refuseVisitor });
  useAutoUpdate(!!player && player.type === 'google' && !isSpinning && !isAuthOpen && !isCloudOpen && !isQuizOpen && unlockedLevel === null && cloud.status !== 'conflict' && !raid && !visitor && !isPanelOpen);


  useEffect(() => {
    let timer;
    if (lastClaimTime) {
      timer = setInterval(() => {
        const now = Date.now();
        if (lastClaimTime > now + 60e3) { setLastClaimTime(now); return; } // saat ileri alınıp düzeltilmiş: ödül o tarihe kadar kilitli kalmasın, en çok bir gün beklenir
        const nextClaim = lastClaimTime + (24 * 60 * 60 * 1000); 
        if (now >= nextClaim) {
           setTimeRemainingStr('ALINABİLİR');
           clearInterval(timer);
        } else {
           const diff = nextClaim - now;
           const h = Math.floor(diff / (1000 * 60 * 60));
           const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
           const s = Math.floor((diff % (1000 * 60)) / 1000);
           setTimeRemainingStr(`${h}s ${m}d ${s}sn`);
        }
      }, 1000);
    } else {
      setTimeRemainingStr('ALINABİLİR');
    }
    return () => clearInterval(timer);
  }, [lastClaimTime]);

  const claimDailyReward = () => {
    if (lastClaimTime && Date.now() < lastClaimTime + 24 * 60 * 60 * 1000) return;
    
    const reward = DAILY_REWARDS[currentDailyDay - 1];
    if (!reward) return;
    play('reward');

    if (reward.type === 'diamond') {
      setDiamonds(d => d + reward.amount);
    } else if (reward.type === 'speed_boost') {
      addSpeedBoost(reward.duration * 1000);
    } else if (reward.type === 'coin_boost') {
      addIncomeBoost(reward.duration * 1000);
    } else if (reward.type === 'chest') {
      const fit = Math.min(reward.count, freeSlots);
      for (let i = 0; i < fit; i++) dropChest(3);
      if (fit < reward.count) {
        clock.owedChests += reward.count - fit;
        toast(`${reward.count - fit} sandık sığmadı. Izgarada yer açtıkça inecek.`, 'sandik');
      }
    }

    bump('dailies');
    setLastClaimTime(Date.now());
    if (currentDailyDay < 30) {
      setCurrentDailyDay(d => d + 1);
    } else {
      setCurrentDailyDay(1);
    }
  };

  // Dilimin genişliği ödülün şansıdır; ince dilimler genişlerin arasına konur (tablo: economy.js)
  const spinTime = (ms) => (ms % 60e3 ? `${ms / 1e3} sn` : `${ms / 60e3} dk`);
  const SPIN_REWARDS = [
    ...SPIN_PRIZES.map((p) => {
      if (p.type === 'ship') { const val = Math.max(1, maxLevel - p.below); return { ...p, val, image: SHIP_IMAGES[val], label: `Seviye ${val} gemi`, tag: `Lv ${val}`, short: ['GEMİ', `LV ${val}`] }; }
      if (p.type === 'bos') return { ...p, label: 'Eski Çizme', tag: 'Boş', short: ['ÇİZME', 'BOŞ'] };
      if (p.type === 'marti' && perks.marti) return { ...p, val: 0, label: 'Martı hayaletten korkup kaçtı', tag: 'Kaçtı', short: ['MARTI', 'KAÇTI'] };
      if (p.type === 'marti') return { ...p, label: `Martı ${p.val} elmasını kaptı`, tag: `-${p.val}`, short: [`-${p.val}`, 'ELMAS'] };
      if (p.type === 'coin') { const val = spinCoins(p.base, maxLevel); return { ...p, val, label: `${formatNumber(val)} Altın`, tag: formatNumber(val), short: [formatNumber(val), 'ALTIN'] }; }
      if (p.type === 'treasure') return { ...p, image: ICONS.hazine, label: 'Hazine çarkı', tag: 'Hazine' };
      if (p.type === 'sandik') return { ...p, image: ICONS.carksandigi, label: 'Çark sandığı', tag: 'Tema' };
      const [amount, name] = p.type === 'diamond' ? [p.val, 'Elmas'] : [spinTime(p.val), p.type === 'income' ? '5x Altın' : '2x Hız'];
      return { ...p, label: `${amount} ${name}`, tag: String(amount), ...(p.weight > 5 && { short: [String(amount), name.toLocaleUpperCase('tr-TR')] }) };
    }),
  ];

  const TREASURES = ITEMS.map(it => ({ type: 'item', key: it.key, val: AGAIN_GEMS, weight: it.chance, image: ICONS[it.key], rarity: it.chance < 3 ? 'efsane' : it.chance < 10 ? 'nadir' : 'sik', label: items.includes(it.key) ? `${it.name} sende var: ${AGAIN_GEMS} elmas` : it.name }));

  const giveShip = (level) => {
    clock.owedShips.push(level);
    if (freeSlotsRef.current < clock.owedShips.length) toast('Izgara dolu. Gemin yer açılınca inecek.', 'sandik');
  };

  // Sonuçlar baştan bellidir ve sıraya yazılır: çark dönerken oyun kapanırsa kalan ödüller kaybolmaz
  const oweSpins = (list) => { clock.owedSpin = list.map(r => ({ type: r.type, val: r.val, key: r.key, rarity: r.rarity })); spinCount.current = list.length; setIsSpinning(true); };
  const handleSpinStart = (list) => {
    oweSpins(list);
    bump('spins', list.length);
    spendGems(spinCost * list.length);
  };

  const handleTreasureStart = (list) => {
    oweSpins(list);
    setKeys(n => Math.max(0, n - 1));
  };

  // list: çarkın durduğu ödül; animasyon atlanınca sırada kalanların hepsi
  const handleSpinFinish = (list) => {
    clock.owedSpin = [].concat(clock.owedSpin || []).slice(list.length);
    if (!clock.owedSpin.length) { clock.owedSpin = null; setIsSpinning(false); }
    play(list.every(r => r.rarity === 'trol') ? 'trol' : 'win');
    list.forEach(giveReward);
  };
  const giveReward = (reward) => {
    if (reward.type === 'coin') {
      setCoins(c => c + reward.val);
      setTotalEarnedCoins(x => x + reward.val);
    } else if (reward.type === 'diamond') setDiamonds(d => d + reward.val);
    else if (reward.type === 'speed') addSpeedBoost(reward.val);
    else if (reward.type === 'income') addIncomeBoost(reward.val);
    else if (reward.type === 'ship') giveShip(reward.val);
    else if (reward.type === 'marti') { setDiamonds(d => Math.max(0, d - reward.val)); bump('marti'); }
    else if (reward.type === 'treasure') setKeys(n => n + 1);
    else if (reward.type === 'sandik') setBoxes(n => n + 1);
    else if (reward.type === 'item') {
      if (items.includes(reward.key)) setDiamonds(d => d + reward.val);
      else setItems(list => (list.includes(reward.key) ? list : [...list, reward.key]));
    }
  };
  // Çark sandığı: sonuç dokunulduğu an belli olur ve hesaba işlenir, animasyon yalnızca gösterir
  const openThemeChest = () => {
    if (!boxes) return null;
    const s = rollSkin();
    const isNew = !skins.includes(s.key);
    setBoxes(n => Math.max(0, n - 1));
    if (isNew) setSkins(list => (list.includes(s.key) ? list : [...list, s.key]));
    else setDiamonds(d => d + s.cost);
    return { skin: s, isNew };
  };
  // Zaten girmiş oyuncu Google'dan döndü: belge bellekte tutulur, onayı yine düğmeye basarak kendisi verir
  useEffect(() => {
    if (!saved || !hasReturned()) return;
    const credential = takeReturned();
    accountIdFromCredential(credential).then((id) => {
      if (id !== accountId) { toast('Bu oyunda açık olan Google hesabını seçmelisin.'); return; }
      rememberCredential(id, credential);
      toast('Google doğrulaması tamam. Devam etmek için aynı düğmeye bir kez daha bas.');
    }).catch(() => toast('Google ile giriş yapılamadı, tekrar dene.'));
  }, []);
  useEffect(() => {
    const owed = [].concat(clock.owedSpin || []); // eski kayıtta tek ödül durur
    if (!owed.length) return;
    handleSpinFinish(owed);
    const { type, val } = owed[0];
    toast(owed.some(r => r.type === 'treasure') ? 'Hazine çarkı seni bekliyor: Çark düğmesine dokun.' : owed.some(r => r.type === 'sandik') ? 'Çark sandığı seni bekliyor: Çark düğmesine dokun.' : owed.length > 1 ? `Yarım kalan ${owed.length} çevirişin sonucu hesabına işlendi.` : type === 'bos' ? 'Yarım kalan çarktan eski bir çizme çıktı.' : type === 'marti' && val ? `Yarım kalan çarkta martı ${val} elmasını kaptı.` : 'Yarım kalan çarkın ödülü hesabına eklendi.', 'cark');
  }, []);

  const buyBoost = (type, minutes, cost) => {
    if (diamonds >= cost) {
      spendGems(cost);
      play('reward');
      const ms = minutes * 60 * 1000;
      if (type === 'speed') {
         addSpeedBoost(ms);
      } else {
         addIncomeBoost(ms);
      }
      toast(`${minutes} dakikalık güçlendirme başladı. Süre yalnızca oyun açıkken işler.`, 'simsek');
      setIsBoostMenuOpen(false);
    } else {
      play('error');
      toast(`Bunun için ${cost} elmas gerekli.`, 'elmas');
    }
  };

  // Satın alınan altın sıralamaya ve "altın kazan" görevine sayılmaz
  const buyGold = (minutes, cost) => {
    if (diamonds < cost) return;
    spendGems(cost);
    const gold = goldForMinutes(minutes, maxLevel);
    setCoins(c => c + gold);
    play('reward');
    toast(`+${formatNumber(gold)} altın`, 'altin');
  };

  // Harcanan altın sıralama puanını düşürmez
  const buyGems = (gems, gold) => {
    if (coins < gold) return;
    setCoins(c => c - gold);
    setDiamonds(d => d + gems);
    clock.gemHeat += gems;
    bump('exchange', gems);
    play('reward');
    toast(`+${gems} elmas`, 'elmas');
  };

  const addXp = (amount) => setPlayerXp(prev => prev + amount);

  useEffect(() => {
    let currentXp = playerXp;
    let currentLvl = playerLevel;
    let leveledUp = false;
    let earnedDiamonds = 0;
    let earnedCoins = 0;

    let xpNeeded = getXpRequirement(currentLvl);

    while (currentXp >= xpNeeded) {
      currentXp -= xpNeeded;
      currentLvl += 1;
      leveledUp = true;
      earnedDiamonds += 2; 
      earnedCoins += scaleCoins(currentLvl * 100, maxLevelRef.current); 
      xpNeeded = getXpRequirement(currentLvl);
    }

    if (leveledUp) {
      setPlayerLevel(currentLvl);
      setPlayerXp(currentXp);
      setDiamonds(prev => prev + earnedDiamonds);
      setCoins(prev => prev + earnedCoins);
      setTotalEarnedCoins(prev => prev + earnedCoins);
    }
  }, [playerXp, playerLevel]);

  // "Aynı anda" görevleri için en yüksek değer tutulur (pisteki gemi ızgarada gölge olarak zaten sayılır)
  useEffect(() => {
    const levels = grid.filter(s => s && !s.isChest).map(s => Number(s.level));
    const now = { fleet: levels.length, track: trackShips.length, income: Math.floor(income), floor: levels.length === grid.length ? Math.min(...levels) : 0 };
    setStats(s => (Object.keys(now).some(k => now[k] > s[k]) ? { ...s, ...Object.fromEntries(Object.keys(now).map(k => [k, Math.max(s[k], now[k])])) } : s));
  }, [grid, trackShips, income]);

  // İki güçlendirme birlikte çalışmaya başlayınca sayılır; kayıt yüklenirken zaten çalışıyorsa sayılmaz
  const isCombo = isSpeedBoost && isIncomeBoost;
  const wasCombo = useRef(isCombo);
  useEffect(() => {
    if (isCombo && !wasCombo.current) bump('combo');
    wasCombo.current = isCombo;
  }, [isCombo]);

  const questProgress = { ...stats, maxLevel, playerLevel, earned: totalEarnedCoins, chests: chestsOpened, bought: shipsBought, played: Math.floor(clock.played / 60000), treasure: items.length, bigBuy: Object.keys(purchaseCounts).reduce((n, l) => n + (Number(l) >= BIG_LEVEL ? purchaseCounts[l] : 0), 0) };
  // Unvanlar: yeni açılan duyurulur, girişte zaten açık olanlar duyurulmaz
  const titleProgress = { ...questProgress, top: topLevel, skins: countFeatured(skins), port: harborTotal(port) };
  const earnedTitles = TITLES.filter(t => isEarned(t, titleProgress)).map(t => t.key).join();
  const knownTitles = useRef(earnedTitles);
  useEffect(() => {
    const old = knownTitles.current.split(',');
    const fresh = TITLES.find(t => earnedTitles.split(',').includes(t.key) && !old.includes(t.key));
    knownTitles.current = earnedTitles;
    if (fresh) toast(`Yeni unvan: ${fresh.name}. Görevler penceresinden seçebilirsin.`, fresh.icon);
  }, [earnedTitles]);
  const questList = QUESTS.filter(q => !q.from || topLevel >= q.from).map((q, order) => {
    const claimed = claimedStages[q.key] || 0;
    const done = claimed >= q.stages.length;
    const [target, diamondsReward, xpReward] = q.stages[Math.min(claimed, q.stages.length - 1)];
    const value = questProgress[q.key];
    return { ...q, order, claimed, done, target, diamondsReward, xpReward, value, next: (q.stages[claimed + 1] || [])[0], ready: !done && value >= target };
  }).sort((a, b) => (b.ready - a.ready) || (a.done - b.done) || (a.order - b.order));

  // --- GÜNLÜK GÖREVLER --- 00.00'da yenilenir (kurallar: daily.js); üçü bitince sandık gelir
  const counters = { merges: stats.merges, bought: shipsBought, chests: chestsOpened, played: clock.played, earned: totalEarnedCoins };
  const dailyRef = useRef(null);
  dailyRef.current = { daily, counters, income };
  useEffect(() => {
    const look = () => {
      const { daily: d, counters: c, income: i } = dailyRef.current, today = dayKey();
      if (isStale(d, today)) setDaily(newDaily(today, c, i, d ? d.boxes : 0));
    };
    look();
    const timer = setInterval(look, 1000);
    return () => clearInterval(timer);
  }, []);
  const tasks = daily ? dailyList(daily, counters) : [];
  const isDayDone = !!daily && !daily.given && tasks.every(t => t.done);
  useEffect(() => {
    if (!isDayDone) return;
    setDaily(d => ({ ...d, given: true, boxes: d.boxes + 1 }));
    play('reward');
    toast('Günlük görevler tamam! Sandığın Görevler sayfasında.', 'sandik');
  }, [isDayDone]);
  const boxText = (p) => {
    if (p.type === 'coin') return `${formatNumber(income * p.seconds)} altın`;
    if (p.type === 'diamond') return `${p.val} elmas`;
    if (p.type === 'ship') return `Seviye ${Math.max(1, maxLevel - p.below)} gemi`;
    return `${p.val / 60e3} dk ${p.type === 'speed' ? '2x hız' : '5x altın'}`;
  };
  const openBox = () => {
    if (!daily || daily.boxes < 1 || !once(`sandik${daily.day}.${daily.given}.${daily.boxes}`)) return null;
    setDaily(d => ({ ...d, boxes: d.boxes - 1 }));
    play('win');
    return rollBox().map((p) => {
      if (p.type === 'coin') { const n = Math.floor(income * p.seconds); setCoins(c => c + n); setTotalEarnedCoins(c => c + n); }
      else if (p.type === 'diamond') setDiamonds(d => d + p.val);
      else if (p.type === 'speed') addSpeedBoost(p.val);
      else if (p.type === 'income') addIncomeBoost(p.val);
      else giveShip(Math.max(1, maxLevel - p.below));
      return { label: boxText(p), icon: { coin: 'altin', diamond: 'elmas', speed: 'roket', income: 'kese' }[p.type], image: p.type === 'ship' ? Asset.fromModule(SHIP_IMAGES[Math.max(1, maxLevel - p.below)]).uri : undefined };
    });
  };

  // Ekran yenilenmeden gelen ikinci dokunuş aynı ödülü bir daha vermesin
  const claimedNow = useRef(new Set()).current;
  const once = (key) => !claimedNow.has(key) && !!claimedNow.add(key);

  // Büyük seviyelerin elması kendiliğinden gelir. Bu ödüllerden önce o seviyeyi geçmiş oyuncular da girişte alır.
  // Çoğu elmas ödülü sonradan geldi: o seviyeleri çoktan geçmiş kaptanlara bir kez telafi
  useEffect(() => {
    if (isRepaid || !canReceive || !once('telafi')) return;
    setIsRepaid(true);
    const gems = veteranGems(topLevel);
    if (!gems) return;
    setDiamonds(d => d + gems);
    play('reward');
    toast(`Usta kaptanlara hediye: ${gems} elmas! Tema mağazasına göz at.`, 'elmas');
  }, [isRepaid, canReceive]);
  const buyPort = (key) => {
    const b = harborList(port).find(x => x.key === key);
    if (!b || !b.cost || diamonds < b.cost || !once(`liman${key}${b.level}`)) return;
    spendGems(b.cost);
    setPort(p => ({ ...p, [key]: b.level + 1 }));
    play('win');
    toast(`${b.name} ${b.level + 1}. kademede: ${b.text((b.level + 1) * b.step)}`, key);
  };
  const buySkin = (key) => {
    const s = skinOf(key);
    if (skins.includes(key) || diamonds < s.cost || !once(`gorunum${key}`)) return;
    spendGems(s.cost);
    setSkins(list => [...list, key]);
    setSkin(key);
    play('win');
    toast(`${s.name} artık senin.${Object.keys(s.perks).length ? ' Avantajları işlemeye başladı.' : ''}`, 'tema');
  };
  useEffect(() => {
    if (!canReceive) return;
    const due = Object.keys(MILESTONES).map(Number).filter(l => topLevel >= l && !milestones.includes(l) && once(`odul${l}`));
    if (!due.length) return;
    const gems = due.reduce((n, l) => n + MILESTONES[l], 0);
    setMilestones(list => [...list, ...due]);
    setDiamonds(d => d + gems);
    if (unlockRef.current === null) { play('reward'); toast(`${due.join(', ')}. seviye gemi ödülün: ${gems} elmas!`, 'elmas'); } // yeni gemi ekranı açıksa ödül orada yazar
  }, [topLevel, canReceive]);

  const claimTheme = (t) => {
    if (topLevel < t.to || album.includes(t.id) || !once(`tema${t.id}`)) return;
    setAlbum(list => [...list, t.id]);
    setDiamonds(d => d + t.gems);
    play('reward');
    toast(`${t.name} tamamlandı: +${t.gems} elmas`, 'elmas');
  };

  const handleClaimQuest = (q) => {
    if (!q.ready || !once(`${q.key}${q.claimed}`)) return;
    play('reward');
    setClaimedStages(c => ({ ...c, [q.key]: q.claimed + 1 }));
    setDiamonds(d => d + q.diamondsReward);
    addXp(q.xpReward);
  };

  const incomeBoostRef = useRef(false);
  useEffect(() => { incomeBoostRef.current = isIncomeBoost; }, [isIncomeBoost]);

  const addIncome = (amount) => {
    if (pausedRef.current) return;
    // Aynı anda dönen gemilerin altını birlikte eklenir: ekran her gemi için ayrı ayrı çizilmez
    incomeRef.current += (incomeBoostRef.current ? amount * 5 : amount) * (1 + goldBonus / 100);
    if (incomeTimer.current) return;
    incomeTimer.current = setTimeout(() => {
      const earned = Math.floor(incomeRef.current);
      incomeRef.current -= earned; // kesir bir sonraki tura kalır
      incomeTimer.current = null;
      setCoins(prev => prev + earned);
      setTotalEarnedCoins(prev => prev + earned);
    }, 200);
  };
  const incomeRef = useRef(0);
  const incomeTimer = useRef(null);
  // Elmas turu: pistteki en yüksek gemilerden yalnızca biri sayılır. Sayaç kayıtta durur, kaldığı yerden sürer.
  const gemsPerLaps = lapGems(maxLevel, extraLapGems(items));
  const gemShip = gemsPerLaps ? trackShips.find(s => Number(s.level) === maxLevel) : null;
  const [lapWin, setLapWin] = useState(null); // { n, key }
  const handleLap = (ship, amount) => {
    if (pausedRef.current) return;
    addIncome(amount);
    if (!gemShip || gemShip.id !== ship.id || (clock.gemLaps += 1) < gemLaps) return;
    clock.gemLaps = 0;
    setDiamonds(d => d + gemsPerLaps);
    bump('lapGems', gemsPerLaps);
    setLapWin({ n: gemsPerLaps, key: Date.now() });
  };
  const isLapNews = gemsPerLaps > 0 && !knowsLaps && !isAuthOpen && !raid && !visitor && !guide && !trying && unlockedLevel === null;
  const showLapInfo = () => toast(!gemShip ? `Seviye ${maxLevel} gemini piste çıkar: her ${gemLaps} turunda ${gemsPerLaps} elmas getirir.`
    : `En yüksek gemin (Seviye ${maxLevel}) her ${gemLaps} turda ${gemsPerLaps} elmas getirir.`, 'elmas');
  useEffect(() => () => clearTimeout(incomeTimer.current), []);

  const activateSpeedBoost = () => {
    if (diamonds >= 5 && !isSpeedBoost) {
      spendGems(5);
      play('reward');
      addSpeedBoost(60000);
    } else if (diamonds < 5) {
      play('error');
      toast('Hız güçlendirmesi için 5 elmas gerekli.', 'elmas');
    }
  };

  const activateIncomeBoost = () => {
    if (diamonds >= 5 && !isIncomeBoost) {
      spendGems(5);
      play('reward');
      addIncomeBoost(30000);
    } else if (diamonds < 5) {
      play('error');
      toast('5x altın için 5 elmas gerekli.', 'elmas');
    }
  };
  
  const handleOpenChest = (chestId) => {
    setGrid(prev => {
      const ng = [...prev];
      const idx = ng.findIndex(s => s && s.id === chestId && s.isChest);
      if (idx !== -1) {
        ng[idx] = { id: Date.now().toString() + Math.random(), level: ng[idx].level };
      }
      return ng;
    });
    setChestsOpened(prev => prev + 1);
  };

  const maxBuyableLevel = Math.max(1, maxLevel - 3);
  const visibleLevelsCount = Math.max(1, maxLevel - 2);

  const handleBuyShip = (levelToBuy) => {
    const cost = shipCost(levelToBuy);
    
    if (coins >= cost) {
      const emptyIndex = grid.findIndex(slot => slot === null);
      if (emptyIndex !== -1) {
        setCoins(prev => prev - cost);
        setPurchaseCounts(prev => ({ ...prev, [levelToBuy]: (prev[levelToBuy] || 0) + 1 }));
        setShipsBought(prev => prev + 1);
        
        addXp(levelToBuy * 5); 
        
        // Tam o anda sandık ya da kazanılan gemi inmiş olabilir: onu ezmeden başka boş göze konur, yer kalmadıysa sıraya girer
        const ship = { id: Date.now().toString() + Math.random(), level: Number(levelToBuy) };
        setGrid(prev => {
          const at = prev[emptyIndex] === null ? emptyIndex : prev.indexOf(null);
          if (at < 0) { if (once(ship.id)) clock.owedShips.push(ship.level); return prev; }
          return prev.map((s, i) => (i === at ? ship : s));
        });
        return true; 
      }
      // Izgara doluysa alınan gemi aynı seviyedeki bir gemiyle birleşir (10 farklı gemiyle oyun kilitlenmesin)
      const lvl = Number(levelToBuy);
      const mergeIndex = lvl < MAX_LEVEL ? grid.findIndex(s => s && !s.isChest && Number(s.level) === lvl) : -1;
      if (mergeIndex !== -1) {
        const target = grid[mergeIndex];
        setCoins(prev => prev - cost);
        setPurchaseCounts(prev => ({ ...prev, [levelToBuy]: (prev[levelToBuy] || 0) + 1 }));
        setShipsBought(prev => prev + 1);
        addXp(lvl * 15);
        countMerge(lvl);
        setGrid(prev => prev.map(s => (s && s.id === target.id ? { ...s, level: lvl + 1 } : s)));
        if (target.isGhost) setTrackShips(ts => ts.map(s => s.id === target.id ? { ...s, level: lvl + 1 } : s));
        return true;
      }
      play('error');
      toast('Izgara dolu. Önce gemi birleştir ya da sandık aç.', 'sandik');
    }
    return false; 
  };

  const handleRecallGhost = (shipId) => {
    setTrackShips(prev => prev.filter(s => s.id !== shipId));
    setGrid(prev => {
        const ng = [...prev];
        const idx = ng.findIndex(s => s && s.id === shipId && s.isGhost);
        if (idx !== -1) {
            ng[idx] = { ...ng[idx], isGhost: false };
        }
        return ng;
    });
  };

  const handleDrop = (gestureState, sIndex, draggedShip, revert) => {
    const mx = gestureState.moveX;
    const my = gestureState.moveY;
    if (pausedRef.current) { revert(); return; } // sürüklerken soru açıldıysa gemi yerine döner

    if (gridRef.current && trackRef.current) {
      gridRef.current.measureInWindow((gx, gy, gw, gh) => {
        if (mx >= gx && mx <= gx + gw && my >= gy && my <= gy + gh) {
          
          const cellW = gw / 2;
          const cellH = gh / 5;
          const tCol = Math.max(0, Math.min(1, Math.floor((mx - gx) / cellW)));
          const tRow = Math.max(0, Math.min(4, Math.floor((my - gy) / cellH)));
          const tIndex = tRow * 2 + tCol;
          
          if (sIndex === tIndex) { revert(); return; }
          
          setGrid(prev => {
            const ng = [...prev];
            const tShip = ng[tIndex];
            const sShip = ng[sIndex];

            if (!sShip || sShip.id !== draggedShip.id || sShip.isGhost || sShip.isChest) {
              setTimeout(revert, 0); return prev;
            }
            if (tShip && tShip.isChest) {
              setTimeout(revert, 0); return prev;
            }

            if (tShip && tShip.isGhost) {
              if (Number(tShip.level) === Number(sShip.level)) {
                const currentLevel = Number(tShip.level);
                if (currentLevel < MAX_LEVEL) {
                  ng[sIndex] = null;
                  ng[tIndex] = { ...tShip, level: currentLevel + 1 };
                  addXp(currentLevel * 10);
                  countMerge(currentLevel);
                  
                  setTimeout(() => {
                    setTrackShips(ts => ts.map(s => s.id === tShip.id ? { ...s, level: currentLevel + 1 } : s));
                  }, 0);
                  return ng;
                }
              }
              setTimeout(revert, 0); return prev;
            }
            
            if (!tShip) {
              ng[sIndex] = null;
              ng[tIndex] = sShip;
              return ng;
            } else if (Number(tShip.level) === Number(sShip.level)) {
              const currentLevel = Number(tShip.level);
              if (currentLevel < MAX_LEVEL) {
                ng[sIndex] = null;
                ng[tIndex] = { id: Date.now().toString() + Math.random(), level: currentLevel + 1 };
                addXp(currentLevel * 10);
                countMerge(currentLevel);
                return ng;
              } else {
                setTimeout(revert, 0); return prev;
              }
            } else {
              setTimeout(revert, 0); return prev;
            }
          });
        } else {
          trackRef.current.measureInWindow((tx, ty, tw, th) => {
            if (mx >= tx && mx <= tx + tw && my >= ty && my <= ty + th) {
              setGrid(prev => {
                const ng = [...prev];
                const sShip = ng[sIndex];
                
                if (!sShip || sShip.id !== draggedShip.id || sShip.isGhost || sShip.isChest) {
                  setTimeout(revert, 0); return prev;
                }

                ng[sIndex] = { ...sShip, isGhost: true };
                setTimeout(() => {
                  setTrackShips(ts => [...ts, { ...sShip, isGhost: false }]);
                }, 0);
                
                return ng;
              });
            } else {
              revert();
            }
          });
        }
      });
    } else {
      revert();
    }
  };

  // Piste giden işlevler sabit kalır, içlerinde hep en güncel hâl çalışır
  const latest = useRef({});
  latest.current = { handleLap, handleRecallGhost, handleDrop, handleOpenChest };
  const track = useRef({
    onLap: (...a) => latest.current.handleLap(...a),
    onRecall: (...a) => latest.current.handleRecallGhost(...a),
    handleDrop: (...a) => latest.current.handleDrop(...a),
    handleOpenChest: (...a) => latest.current.handleOpenChest(...a),
  }).current;

  // Kısa ekranda soldaki beş düğme alt çubuğa binmesin
  const sideH = Math.max(44, Math.min(62, (height - 250) / 5 - 7));
  const sideGap = sideH < 62 ? 7 : 10;
  const renderSidebarButton = (icon, label, onPress, badge) => (
    <TouchableOpacity style={[styles.sidebarBtn, { height: sideH }]} onPress={onPress}>
      <LinearGradient colors={look.btn} style={[styles.sidebarBtnBg, { borderColor: look.edge[0], borderBottomColor: look.edge[1] }]}>
        <View style={styles.sidebarShine} />
        <Ico n={icon} s={Math.min(36, sideH - 24)} />
        <Text style={styles.sidebarLabel} numberOfLines={1}>{label}</Text>
      </LinearGradient>
      {badge && <View style={styles.sidebarBadge}><Text style={styles.sidebarBadgeText}>!</Text></View>}
    </TouchableOpacity>
  );

  const cardLook = { backgroundColor: look.card.back, borderColor: look.card.line };
  const canTakeOffer = !!offer && canTake(offer, dealRef.current);
  const hasUnclaimedQuests = questList.some(q => q.ready);

  return (
    <View style={[styles.container, { backgroundColor: look.base }]}>
      <StatusBar barStyle="light-content" backgroundColor="#040F23" />
      <Backdrop image={SKIN_IMAGES[view]} />
      {view === 'galaksi' && <Space />}
      
      {/* PROFESYONEl SU ANİMASYONU */}
      <Sea skin={view} />

      <Header look={look} isNarrow={width < 360} isCompact={width < 430} name={playerName} coins={coins} diamonds={diamonds} playerLevel={playerLevel} playerXp={playerXp} onOpenProfile={() => setIsProfileOpen(true)} onOpenSettings={() => setIsSettingsOpen(true)} onOpenGold={() => setIsGoldOpen(true)} onOpenGems={() => setIsGemOpen(true)} />
      
      {/* SOL YAN BAR */}
      <View style={[styles.leftSidebar, { gap: sideGap }]}>
        {renderSidebarButton('ayar', 'Ayarlar', () => setIsSettingsOpen(true))}
        {renderSidebarButton('gorev', 'Görevler', () => setIsProfileOpen(true), hasUnclaimedQuests || (!!daily && daily.boxes > 0))}
        {renderSidebarButton('gunluk', 'Günlük', () => setIsDailyOpen(true), timeRemainingStr === 'ALINABİLİR')}
        {renderSidebarButton('album', 'Albüm', () => setIsAlbumOpen(true), readyThemes(topLevel, album).length > 0)}
        {renderSidebarButton('liman', 'Liman', () => setIsPortOpen(true))}
      </View>

      {/* SAĞ YAN BAR */}
      <View style={[styles.rightSidebar, { gap: sideGap }]}>
        <TouchableOpacity style={[styles.sidebarBtn, { height: sideH }]} onPress={() => setIsLeaderboardOpen(true)} aria-label="Sıralama">
          <LinearGradient colors={['#8A5A12', '#4A2C08', '#2A1804']} style={[styles.sidebarBtnBg, { borderColor: '#FFD873', borderBottomColor: '#1C0F02' }]}>
            <View style={styles.sidebarShine} />
            <Ico n="madalya" s={Math.min(34, sideH - 24)} />
            <Text style={styles.rankNum}>{ranking.rank ? `#${ranking.rank}` : 'Sıran'}</Text>
          </LinearGradient>
        </TouchableOpacity>

        {renderSidebarButton('cark', 'Çark', openWheel, keys > 0)}
        {renderSidebarButton('simsek', 'Güçlendir', () => setIsBoostMenuOpen(true))}
        {renderSidebarButton('tema', 'Temalar', () => setIsThemesOpen(true))}
        {offer && renderSidebarButton('denizalti', 'Teklif', () => setIsOfferOpen(true), true)}
      </View>

      <View style={styles.gameArea}>
        <View style={{ width: 340 * appScale, height: 540 * appScale, justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: 340, height: 540, transform: [{ scale: appScale }] }}>
            <TrackSystem look={look} trackShips={trackShips} topLevel={maxLevel} {...track} trackRef={trackRef} grid={grid} gridRef={gridRef} isSpeedBoost={isSpeedBoost} isPaused={isPaused} />
            {gemsPerLaps > 0 && <GemLap laps={clock.gemLaps} total={gemLaps} won={lapWin} level={maxLevel} isAfloat={!!gemShip} isNew={isLapNews} onInfo={showLapInfo} />}
            {raid && <Raid raid={raid} skin={view} scale={appScale} onHit={hitRaid} onGone={() => { clock.calm = EVENT_GAP; setRaid(null); }} />}
            {sunk && <Sunk key={sunk.key} index={sunk.index} image={SHIP_IMAGES[sunk.level]} onDone={() => setSunk(null)} />}
            {guide && guide.from && <GuideHand from={guide.from} to={guide.to} />}
          </View>
        </View>
      </View>

      {trying && !isAuthOpen && <ThemeTry key={trying} skin={skinOf(trying)} diamonds={diamonds} onBuy={() => { buySkin(trying); setTrying(null); }} onBack={() => { setTrying(null); if (!isPanelOpen) setIsThemesOpen(true); }} />}
      {guide && <Guide step={guide} onEnd={endGuide} />}
      {isLapNews && <Visitor visitor={{ who: 'tur', gems: gemsPerLaps, laps: gemLaps }} onRefuse={() => setKnowsLaps(true)} />}
      {visitor && !isAuthOpen && <Visitor visitor={visitor} canPay={diamonds >= visitor.gems} onGive={giveVisitor} onRefuse={refuseVisitor} />}

      {/* ALT BAR */}
      <LinearGradient colors={look.bottom} style={styles.bottomBarContainer}>
        <View style={styles.bottomBarContent}>
          
          <TouchableOpacity style={[styles.mainActionBtn, { flex: 1.2 }]} onPress={() => setIsShopOpen(true)}>
            <LinearGradient colors={look.card.colors} style={[styles.mainActionBtnBg, { borderColor: look.card.edge }]}>
              <Image source={SHIP_IMAGES[maxLevel]} style={{ width: 34, height: 34, resizeMode: 'contain' }} />
              <Text style={styles.mainActionLabel}>GEMİLER</Text>
              <Text style={[styles.mainActionLvl, { color: look.card.edge }]}>Lv. {maxLevel}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.boostCard, cardLook]} onPress={() => {
              if (canAffordQuick) handleBuyShip(quickBuyLevel);
              else { play('error'); toast(`${formatNumber(quickBuyCost - coins)} altın daha gerekli.`, 'altin'); }
            }}>
            <Image source={SHIP_IMAGES[quickBuyLevel]} style={{ width: 28, height: 28, resizeMode: 'contain', marginBottom: 2, opacity: canAffordQuick ? 1 : 0.5 }} />
            <Text style={styles.boostTitle}>HIZLI AL</Text>
            <Text style={[styles.boostDuration, { color: look.card.edge }]}>Lv. {quickBuyLevel}</Text>
            <LinearGradient colors={canAffordQuick ? ['#FFD700', '#DAA520'] : ['#555', '#333']} style={styles.buyBoostBtn}>
              <Text style={styles.buyBoostText}><Ico n="altin" s={13} /> {formatNumber(quickBuyCost)}</Text>
            </LinearGradient>
            {guide && guide.button && <GuideMark />}
          </TouchableOpacity>

          <TouchableOpacity style={[styles.boostCard, cardLook, isIncomeBoost && styles.boostCardOn]} onPress={activateIncomeBoost}>
            <Ico n="kese" s={30} />
            <Text style={styles.boostTitle}>5x ALTIN</Text>
            <Text style={[styles.boostDuration, { color: look.card.edge }]}>30 sn</Text>
            <LinearGradient colors={isIncomeBoost ? BOOST_ON : ['#00E5FF', '#0099AA']} style={styles.buyBoostBtn}>
              {isIncomeBoost ? <BoostLeft get={() => clock.incomeLeft} style={[styles.buyBoostText, styles.boostLeft]} /> : <Text style={styles.buyBoostText}>5 <Ico n="elmas" s={13} /></Text>}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.boostCard, cardLook, isSpeedBoost && styles.boostCardOn]} onPress={activateSpeedBoost}>
            <Ico n="roket" s={30} />
            <Text style={styles.boostTitle}>HIZ x2</Text>
            <Text style={[styles.boostDuration, { color: look.card.edge }]}>1 dk</Text>
            <LinearGradient colors={isSpeedBoost ? BOOST_ON : ['#00D150', '#008C36']} style={styles.buyBoostBtn}>
              {isSpeedBoost ? <BoostLeft get={() => clock.speedLeft} style={[styles.buyBoostText, styles.boostLeft]} /> : <Text style={styles.buyBoostText}>5 <Ico n="elmas" s={13} /></Text>}
            </LinearGradient>
          </TouchableOpacity>

        </View>
      </LinearGradient>

      {/* DENİZALTI TEKLİFİ */}
      <Panel visible={isOfferOpen && !!offer} width={380} icon="denizalti" title="Denizaltı teklifi" subtitle="Kısa süreliğine" chip={offer && offer.gold ? ['altin', formatNumber(coins)] : ['elmas', formatGems(diamonds)]} onClose={closeOffer}>
            {offer && (
              <View style={{ alignItems: 'center', marginTop: 14 }}>
                {offer.ship ? <Image source={SHIP_IMAGES[offer.ship]} style={{ width: 90, height: 90, resizeMode: 'contain' }} /> : <Ico n={offer.icon} s={90} />}
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 8 }}>{offer.title}</Text>
                <Text style={{ color: '#b8c9e0', fontSize: 14, textAlign: 'center', marginTop: 3 }}>{offer.desc}</Text>
                <Text style={{ color: '#7dffb0', fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 6 }}>
                  {offer.market ? `Markette ${formatNumber(offer.market)} altın` : `Normalde ${formatNumber(offer.normal)} ${offer.gold ? 'altın' : 'elmas'}`}
                </Text>
                <Text style={{ color: '#ff9a9a', fontSize: 12, fontWeight: 'bold', minHeight: 18, marginTop: 8 }}>
                  {canTakeOffer ? '' : freeSlots < offer.slots ? `Izgarada ${offer.slots} boş yer gerekiyor.` : offer.gold ? 'Altının yetmiyor.' : 'Elmasın yetmiyor.'}
                </Text>
                <TouchableOpacity disabled={!canTakeOffer} style={[styles.goldBtn, !canTakeOffer && styles.goldBtnOff]} onPress={acceptOffer}>
                  <Text style={[styles.goldBtnText, !canTakeOffer && styles.goldBtnOffText]}>Al: {offer.gold ? formatNumber(offer.gold) : offer.cost} <Ico n={offer.gold ? 'altin' : 'elmas'} s={18} /></Text>
                </TouchableOpacity>
                <TouchableOpacity style={{ paddingTop: 16, paddingHorizontal: 20 }} onPress={closeOffer}>
                  <Text style={{ color: '#9fb6d6', fontWeight: 'bold' }}>İlgilenmiyorum</Text>
                </TouchableOpacity>
              </View>
            )}
      </Panel>

      {/* ELMASLA ALTIN */}
      <Panel visible={isGoldOpen} width={420} icon="altin" title="Altın al" subtitle="Paketler filonla büyür" chip={['elmas', formatGems(diamonds)]} footer="Satın alınan altın sıralama puanına eklenmez." onClose={() => setIsGoldOpen(false)}>
            <View>
              {GOLD_PACKS.map(([cost, minutes, name, icon]) => (
                <View key={cost} style={styles.shopItem}>
                  <View style={{ width: 54, alignItems: 'center', marginRight: 10 }}><Ico n={icon} s={48} /></View>
                  <View style={styles.shopItemInfo}>
                    <Text style={styles.shopItemNote}>{name}</Text>
                    <Text style={{ color: '#F4D03F', fontSize: 19, fontWeight: '900' }}>+{formatNumber(goldForMinutes(minutes, maxLevel))}</Text>
                  </View>
                  <TouchableOpacity disabled={diamonds < cost} style={[styles.goldBtn, styles.rowBtn, diamonds < cost && styles.goldBtnOff]} onPress={() => buyGold(minutes, cost)}>
                    <Text style={[styles.goldBtnText, diamonds < cost && styles.goldBtnOffText]}>{cost} <Ico n="elmas" s={18} /></Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>

      </Panel>

      {/* ALTINLA ELMAS */}
      <Panel visible={isGemOpen} width={420} icon="elmas" title="Elmas al" subtitle="Altınınla öde" chip={['altin', formatNumber(coins)]} footer="Art arda alınca fiyat yükselir, oynadıkça geri düşer. Harcadığın altın sıralama puanını düşürmez." onClose={() => setIsGemOpen(false)}>
            <View>
              {GEM_PACKS.map(([gems, minutes, name]) => {
                const gold = goldForGems(minutes, income, clock.gemHeat);
                const canBuy = coins >= gold;
                return (
                  <View key={gems} style={styles.shopItem}>
                    <View style={{ width: 54, alignItems: 'center', marginRight: 10 }}><Ico n="elmas" s={gems < 10 ? 32 : gems < 20 ? 40 : 50} /></View>
                    <View style={styles.shopItemInfo}>
                      <Text style={styles.shopItemNote}>{name}</Text>
                      <Text style={{ color: '#7dffb0', fontSize: 19, fontWeight: '900' }}>+{gems} elmas</Text>
                    </View>
                    <TouchableOpacity aria-label={`${gems} elmas al`} disabled={!canBuy} style={[styles.goldBtn, styles.rowBtn, !canBuy && styles.goldBtnOff]} onPress={() => buyGems(gems, gold)}>
                      <Text style={[styles.goldBtnText, !canBuy && styles.goldBtnOffText]}><Ico n="altin" s={17} /> {formatNumber(gold)}</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
      </Panel>

      {/* --- MODALLAR --- */}
      <Panel visible={isProfileOpen} width={500} icon="gorev" title="Görevler" subtitle={`Seviye ${playerLevel}, ${formatNumber(playerXp)} / ${formatNumber(getXpRequirement(playerLevel))} XP`} chip={['elmas', formatGems(diamonds)]} onClose={() => setIsProfileOpen(false)}>
            <TitleRow title={title} progress={titleProgress} onOpen={() => { setIsProfileOpen(false); setIsTitlesOpen(true); }} />
            {daily && <DailyTasks list={tasks} boxes={daily.boxes} format={formatNumber} describe={boxText} onOpen={openBox} />}
            <View>
              {questList.map(q => {
                const fmt = q.format ? (n => (n < q.target ? formatNumber(n) : q.format(q.target))) : (n => String(Math.min(n, q.target)));
                const pct = q.done ? 100 : Math.min(100, (q.value / q.target) * 100);
                return (
                  <View key={q.key} style={[styles.questItem, q.ready && { borderColor: '#FFC832' }, q.done && { opacity: 0.55 }]}>
                    <View style={styles.questIcon}><Ico n={q.icon} s={36} /></View>
                    <View style={styles.shopItemInfo}>
                      <Text style={styles.questTitle}>{q.title(q.target)}</Text>
                      <View style={styles.questBarBg}><View style={[styles.questBarFill, { width: `${pct}%` }, (q.ready || q.done) && { backgroundColor: '#00D150' }]} /></View>
                      <Text style={styles.questMeta}>{q.done ? 'Tüm aşamalar bitti' : `${fmt(q.value)} / ${q.format ? q.format(q.target) : q.target}   Aşama\u00a0${q.claimed + 1}/${q.stages.length}${q.next ? `   Sonra\u00a0${q.format ? q.format(q.next) : q.next}` : ''}`}</Text>
                    </View>
                    <TouchableOpacity style={[styles.questBtn, q.ready && { backgroundColor: '#FFC832' }]} onPress={() => handleClaimQuest(q)} disabled={!q.ready}>
                      {q.done ? <Text style={{ fontSize: 20, fontWeight: '900', color: '#3ee07f' }}>✓</Text> : (
                        <>
                          <Text style={[styles.questBtnText, q.ready && { color: '#3b2300' }]}>{q.diamondsReward} <Ico n="elmas" s={16} /></Text>
                          <Text style={[styles.questBtnSub, q.ready && { color: '#3b2300' }]}>{q.ready ? 'Al' : q.xpReward ? `${formatNumber(q.xpReward)} XP` : ''}</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
      </Panel>

      <Panel visible={isShopOpen} width={500} icon="kasa" title="Market" subtitle={`En iyi: Lv. ${maxLevel}`} chip={['altin', formatNumber(coins)]} onClose={() => setIsShopOpen(false)}>
            <View>
              {Array.from({length: Math.min(MAX_LEVEL, maxLevel + SHOP_AHEAD)}, (_, i) => i + 1).map(level => {
                const cost = shipCost(level);
                const isUnlocked = level <= maxLevel;
                const canAfford = coins >= cost;
                const rate = coinPerSecond(level);
                
                return (
                  <View key={level} ref={level === maxLevel ? showRow : undefined} style={[styles.shopItem, !isUnlocked && { backgroundColor: 'rgba(4,14,34,0.4)' }]}>
                    <View style={[styles.shopItemImgBox, !isUnlocked && { opacity: 0.45 }]}>
                        <Image source={SHIP_IMAGES[level]} style={[styles.shopItemImage, !isUnlocked && { tintColor: '#555' }]} />
                    </View>
                    <View style={styles.shopItemInfo}>
                      <Text style={[styles.shopItemLevel, !isUnlocked && { color: '#a9bddb' }]}>Seviye {level}</Text>
                      <Text style={styles.shopItemNote}>{isUnlocked ? <>Saniyede <Ico n="altin" s={14} /> {rate < 100 ? rate.toFixed(1) : formatNumber(rate)}</> : `Önce Seviye ${level} gemiye ulaş`}</Text>
                    </View>
                    {isUnlocked && (
                      <TouchableOpacity aria-label={`Seviye ${level} gemi al`} style={[styles.goldBtn, styles.rowBtn, !canAfford && styles.goldBtnOff]} onPress={() => handleBuyShip(level)} disabled={!canAfford}>
                        <Text style={[styles.goldBtnText, !canAfford && styles.goldBtnOffText]}><Ico n="altin" s={17} /> {formatNumber(cost)}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
              {maxLevel + SHOP_AHEAD < MAX_LEVEL && <Text style={[styles.shopItemNote, { textAlign: 'center', paddingVertical: 12 }]}>{MAX_LEVEL - maxLevel - SHOP_AHEAD} gemi daha keşfedilmeyi bekliyor</Text>}
            </View>
      </Panel>

      <Panel visible={isSettingsOpen} width={480} icon="ayar" title="Ayarlar" onClose={() => setIsSettingsOpen(false)}>
            
            <View>
              {status.yonetici && (
                <TouchableOpacity onPress={() => { setIsSettingsOpen(false); setIsAdminOpen(true); }} style={[styles.goldBtn, { paddingVertical: 12, marginBottom: 16, alignItems: 'center' }]}>
                  <Text style={styles.goldBtnText}>Yönetici paneli</Text>
                </TouchableOpacity>
              )}
              {/* Hesap Bilgileri */}
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Hesap</Text>
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Kaptan adı</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.settingsValue}>{playerName}</Text>
                    <TouchableOpacity
                      style={{ marginLeft: 10, backgroundColor: '#1E88D6', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 }}
                      onPress={() => { if (player && player.type === 'misafir') { setIsSettingsOpen(false); setAuthView('menu'); } else { setIsSettingsOpen(!!status.ad); rename(); } }}
                    >
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>{player && player.type === 'misafir' ? 'Giriş yap' : 'Değiştir'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                {player && player.type === 'misafir' && (
                  <Text style={{ color: '#9fb6d6', fontSize: 12, marginTop: -4, marginBottom: 10 }}>Misafirin adı değişmez, ilerlemesi kaydedilmez ve sıralamaya girmez. Hepsi için giriş yap.</Text>
                )}
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Kayıt tarihi</Text>
                  <Text style={styles.settingsValue}>{registerDate}</Text>
                </View>
                {player && player.type === 'google' && (
                  <>
                    <Text style={{ color: saveFailed ? '#ff7a7a' : '#9fb6d6', fontSize: 12, marginBottom: 10 }}>
                      {saveFailed ? 'İlerlemen kaydedilemiyor. Tarayıcında site verilerine izin ver.' : 'İlerlemen bu tarayıcıda otomatik kaydediliyor.'}
                    </Text>
                    <View style={styles.settingsRow}>
                      <Text style={styles.settingsLabel}>Cihazlar arası kayıt</Text>
                      <Switch aria-label="Cihazlar arası kayıt" value={cloud.status !== 'off'} onValueChange={toggleCloud} {...SWITCH} />
                    </View>
                    <Text style={{ color: cloud.status === 'login' || cloud.status === 'offline' ? '#ffd27a' : '#9fb6d6', fontSize: 12, marginTop: -4, marginBottom: 12 }}>
                      {{ off: 'Açarsan telefonda ve bilgisayarda kaldığın yerden devam edersin.', login: 'Bu cihazın bağlantısı düştü. Yeniden bağlanmak için Google ile doğrula.', offline: 'Sunucuya ulaşılamıyor. Şimdilik bu cihaza kaydediliyor.' }[cloud.status] || 'Bağlı. Aynı Google hesabıyla girdiğin her cihazda kaldığın yerden devam edersin. Kapatırsan sunucudaki kopya silinir.'}
                    </Text>
                    <TouchableOpacity onPress={signOut} style={{ backgroundColor: '#1E88D6', borderRadius: 10, paddingVertical: 11, alignItems: 'center' }}>
                      <Text style={{ color: '#fff', fontSize: 14, fontWeight: '900' }}>Çıkış yap</Text>
                    </TouchableOpacity>
                    {confirmDelete ? (
                      <View style={{ marginTop: 12 }}>
                        <Text style={{ color: '#ffb3b3', fontSize: 12, textAlign: 'center' }}>Tüm ilerlemen ve sıralamadaki yerin kalıcı olarak silinecek. Emin misin?</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
                          <TouchableOpacity onPress={() => setConfirmDelete(false)} style={{ paddingHorizontal: 18, paddingVertical: 8 }}><Text style={{ color: '#fff', fontWeight: 'bold' }}>Vazgeç</Text></TouchableOpacity>
                          <TouchableOpacity onPress={deleteAccount} style={{ backgroundColor: '#c62828', borderRadius: 8, paddingHorizontal: 18, paddingVertical: 8 }}><Text style={{ color: '#fff', fontWeight: 'bold' }}>Evet, sil</Text></TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <TouchableOpacity onPress={() => setConfirmDelete(true)} style={{ paddingTop: 12, alignItems: 'center' }}>
                        <Text style={{ color: '#ff8a8a', fontSize: 12 }}>Hesap kaydımı sil</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>

              {/* İstatistikler */}
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>İstatistikler</Text>
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Toplam kazanılan altın</Text>
                  <Text style={styles.settingsValue}><Ico n="altin" s={16} /> {formatNumber(totalEarnedCoins)}</Text>
                </View>
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Hazine ve tema bonusu</Text>
                  <Text style={styles.settingsValue}>+%{goldBonus} altın</Text>
                </View>
              </View>

              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Uygulama olarak kur</Text>
                <InstallBox />
              </View>

              {/* Ses ve Müzik */}
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Ses ve müzik</Text>
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Oyun sesleri</Text>
                  <Switch value={soundEnabled} onValueChange={setSoundEnabled} {...SWITCH} />
                </View>
                {soundEnabled && (
                  <View style={styles.settingsRow}>
                    <Text style={styles.settingsLabel}>Ses seviyesi</Text>
                    <View style={styles.volumeControl}>
                      <TouchableOpacity onPress={() => setSoundVolume(Math.max(0, soundVolume - 1))} style={styles.volBtn}><Text style={styles.volBtnText}>-</Text></TouchableOpacity>
                      <Text style={styles.volText}>{soundVolume}</Text>
                      <TouchableOpacity onPress={() => setSoundVolume(Math.min(10, soundVolume + 1))} style={styles.volBtn}><Text style={styles.volBtnText}>+</Text></TouchableOpacity>
                    </View>
                  </View>
                )}
                
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Müzik</Text>
                  <Switch value={musicEnabled} onValueChange={setMusicEnabled} {...SWITCH} />
                </View>
                {musicEnabled && (
                  <View style={styles.settingsRow}>
                    <Text style={styles.settingsLabel}>Müzik seviyesi</Text>
                    <View style={styles.volumeControl}>
                      <TouchableOpacity onPress={() => setMusicVolume(Math.max(0, musicVolume - 1))} style={styles.volBtn}><Text style={styles.volBtnText}>-</Text></TouchableOpacity>
                      <Text style={styles.volText}>{musicVolume}</Text>
                      <TouchableOpacity onPress={() => setMusicVolume(Math.min(10, musicVolume + 1))} style={styles.volBtn}><Text style={styles.volBtnText}>+</Text></TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>

              {/* Ekran ve Titreşim */}
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionTitle}>Ekran ve titreşim</Text>
                {document.fullscreenEnabled ? (
                  <View style={styles.settingsRow}>
                    <Text style={styles.settingsLabel}>Tam ekran</Text>
                    <Switch aria-label="Tam ekran" value={isFullscreen} onValueChange={toggleFullscreen} {...SWITCH} />
                  </View>
                ) : (
                  <Text style={{ color: '#9fb6d6', fontSize: 12, marginBottom: 10 }}>Bu tarayıcı tam ekranı desteklemiyor.</Text>
                )}
                <View style={styles.settingsRow}>
                  <Text style={styles.settingsLabel}>Titreşim</Text>
                  <Switch aria-label="Titreşim" value={vibrationEnabled} onValueChange={setVibrationEnabled} {...SWITCH} />
                </View>
                {!canVibrate && <Text style={{ color: '#9fb6d6', fontSize: 12 }}>Titreşim yalnızca Android telefonlarda çalışır.</Text>}
              </View>
            </View>
      </Panel>

      {/* GÜNLÜK ÖDÜL MODALI */}
      <Panel visible={isDailyOpen} width={500} icon="gunluk" title="Günlük ödüller" subtitle={timeRemainingStr === 'ALINABİLİR' ? 'Bugünün ödülü hazır' : `Sıradaki: ${timeRemainingStr}`} chip={['elmas', formatGems(diamonds)]} onClose={() => setIsDailyOpen(false)}>
        <DailyGrid rewards={DAILY_REWARDS} day={currentDailyDay} isReady={timeRemainingStr === 'ALINABİLİR'} hasClaimed={lastClaimTime !== null} onClaim={claimDailyReward} />
      </Panel>

      {/* GEMİ ALBÜMÜ */}
      <Panel visible={isAlbumOpen} width={500} icon="album" title="Gemi albümü" subtitle={`${topLevel} / ${MAX_LEVEL} gemi bulundu`} chip={['elmas', formatGems(diamonds)]} onClose={() => setIsAlbumOpen(false)}>
        <Album images={SHIP_IMAGES} topLevel={topLevel} taken={album} rate={(l) => (coinPerSecond(l) < 100 ? coinPerSecond(l).toFixed(1) : formatNumber(coinPerSecond(l)))} onClaim={claimTheme} onShare={() => { setIsAlbumOpen(false); setIsShareOpen(true); }} />
      </Panel>

      {/* FİLONU PAYLAŞ */}
      <Panel visible={isShareOpen} width={420} icon="album" title="Filonu paylaş" subtitle="Arkadaşların da görsün" onClose={() => setIsShareOpen(false)}>
        <ShareFleet name={playerName} topLevel={topLevel} fleet={liveRef.current.levels.slice().sort((a, b) => b - a)} income={formatNumber(income)} images={SHIP_IMAGES} />
      </Panel>

      {/* TEMA MAĞAZASI */}
      <Panel visible={isPortOpen} width={460} icon="liman" title="Liman" subtitle="Binaları elmasla yükselt" chip={['elmas', formatGems(diamonds)]} footer="Etkiler kalıcıdır; hazinelerin ve temaların etkisine eklenir." onClose={() => setIsPortOpen(false)}>
        <Harbor port={port} diamonds={diamonds} onBuy={buyPort} />
      </Panel>
      <Panel visible={isTitlesOpen} width={460} icon="madalya" title="Unvanlar" subtitle="Oynadıkça açılır" footer="Seçtiğin unvan, sıralamaya katıldıysan adının altında herkese görünür." onClose={() => setIsTitlesOpen(false)}>
        <Titles title={title} progress={titleProgress} onPick={(key) => { setTitle(key); play('buy'); }} />
      </Panel>
      <Panel visible={isThemesOpen} width={460} icon="tema" title="Temalar" subtitle="Denizini değiştir" chip={['elmas', formatGems(diamonds)]} footer="Avantajlar kalıcıdır ve birikir. Görünümü değiştirsen de sürer." onClose={() => setIsThemesOpen(false)}>
        <ThemeShop owned={skins} active={skin} diamonds={diamonds} onBuy={buySkin} onUse={(key) => { setSkin(key); play('buy'); }} onTry={(key) => { setTrying(key); setIsThemesOpen(false); }} />
      </Panel>

      {/* SEN YOKKEN KAZANÇ */}
      <Panel visible={away !== null} width={380} icon="kumsaati" title="Hoş geldin kaptan" subtitle={away ? `${spell(away.ms)} yoktun` : ''} footer={`Sen yokken filon %${Math.round(AWAY_RATE * 100 * awayBoost(items) * perks.away)} hızla, en çok ${AWAY_MAX_MS / 3600e3} saat çalışır. Bu altın sıralama puanına eklenmez.`} onClose={() => setAway(null)}>
        {away && (
          <View style={{ alignItems: 'center' }}>
            <Ico n="kese" s={92} />
            <Text style={{ color: '#c3d4ec', fontSize: 14, marginTop: 6 }}>Filon sen yokken kazandı</Text>
            <Text style={{ color: '#F4D03F', fontSize: 34, fontWeight: '900', marginTop: 2, marginBottom: 16 }}>+{formatNumber(away.gold)}</Text>
            <TouchableOpacity style={styles.goldBtn} onPress={() => { play('reward'); setAway(null); }}><Text style={styles.goldBtnText}>Teşekkürler</Text></TouchableOpacity>
          </View>
        )}
      </Panel>

      {/* SIRALAMA MODALI */}
      <Panel visible={isLeaderboardOpen} width={480} icon="kupa" title="Küresel sıralama" subtitle="En çok altın kazanan 50 kaptan" onClose={() => setIsLeaderboardOpen(false)}>
            <Leaderboard
              onTitles={() => { setIsLeaderboardOpen(false); setIsTitlesOpen(true); }}
              ranking={ranking}
              account={player && player.type === 'google' ? player.id : null}
              format={formatNumber}
              onLogin={() => { setIsLeaderboardOpen(false); setAuthView('menu'); }}
              onRename={() => { setIsLeaderboardOpen(false); rename(); }}
            />
      </Panel>

      {/* YÖNETİCİ PANELİ */}
      <Panel visible={isAdminOpen && status.yonetici} width={500} icon="amblem" title="Yönetici paneli" subtitle="Oyuncuları yönet" onClose={() => setIsAdminOpen(false)}>
        <AdminPanel account={player && player.id} format={formatNumber} />
      </Panel>

      {/* ÇARK MODALI */}
      <Panel visible={isSpinOpen} width={400} icon={wheel === 'sandik' ? 'carksandigi' : wheel} title={{ cark: 'Kaptanın çarkı', hazine: 'Hazine çarkı', sandik: 'Çark sandığı' }[wheel]} subtitle={{ cark: 'Dümeni çevir', hazine: 'Kalıcı bir hazine kazan', sandik: 'İçinde tema var' }[wheel]} chip={['elmas', formatGems(diamonds)]} onClose={() => { if (!isSpinning) setIsSpinOpen(false); }}>
        {wheel === 'sandik'
          ? <ThemeChest left={boxes} active={skin} isQuick={isSkipOn()} onOpen={openThemeChest} onUse={(key) => { setSkin(key); play('buy'); }} onBack={() => setWheel('cark')} />
          : wheel === 'hazine'
          ? <SpinWheel key="hazine" isTreasure spins={keys} rewards={TREASURES} owned={items} onStart={handleTreasureStart} onFinish={handleSpinFinish} onBack={() => setWheel('cark')} />
          : <SpinWheel key="cark" rewards={SPIN_REWARDS} diamonds={diamonds} cost={spinCost} spins={0} waitText={{ hazine: 'Hazine çarkı açılıyor…', sandik: 'Çark sandığı açılıyor…' }[nextWheel]} owned={items} onStart={handleSpinStart} onFinish={handleSpinFinish} />}
      </Panel>

      {/* GÜÇLENDİRME MODALI */}
      <Panel visible={isBoostMenuOpen} width={460} icon="simsek" title="Güçlendirmeler" subtitle="Oyun açıkken işler" chip={['elmas', formatGems(diamonds)]} footer="Elmas; görevlerden, günlük ödülden ve çarktan gelir." onClose={() => setIsBoostMenuOpen(false)}>
        <BoostMenu diamonds={diamonds} getLeft={(type) => (type === 'speed' ? clock.speedLeft : clock.incomeLeft)} onBuy={buyBoost} />
      </Panel>

      {unlockedLevel && (
        <UnlockShow
          key={unlockedLevel}
          level={unlockedLevel}
          oldImage={SHIP_IMAGES[unlockedLevel - 1]}
          newImage={SHIP_IMAGES[unlockedLevel]}
          gems={MILESTONES[unlockedLevel]}
          lapText={unlockedLevel === GEM_LAP_FROM ? `Artık her ${gemLaps} turda ${gemsPerLaps} elmas!` : null}
          isLast={unlockedLevel === MAX_LEVEL}
          income={coinPerSecond(unlockedLevel) < 100 ? coinPerSecond(unlockedLevel).toFixed(1) : formatNumber(coinPerSecond(unlockedLevel))}
          onDone={() => setUnlockedLevel(null)}
        />
      )}
      <ToastHost />
      {isSideways && <TurnPhone />}
      {status.yasak ? <Banned onSignOut={signOut} />
        : isTakenOver ? <OtherTab />
        : cloud.status === 'taken' ? <OtherTab isDevice onContinue={cloud.resume} />
        : isCloudOpen ? <CloudAsk account={player.id} cloud={cloud} onClose={() => { setIsCloudAsking(false); setIsLoginLater(true); }} />
          : cloud.status === 'conflict' ? <CloudConflict cloud={cloud} mine={snapshotRef.current.data} format={formatNumber} />
            : cloud.status === 'checking' && <CloudChecking />}

      {/* Son sırada: açık olan diğer pencerelerin üstüne çıkar */}
      <MathCheck visible={isQuizOpen} onCorrect={() => setIsQuizOpen(false)} />
      <AuthScreen
        visible={isAuthOpen}
        startView={authView || firstView}
        player={player}
        background={BG_IMAGE}
        ships={[SHIP_IMAGES[175], SHIP_IMAGES[200], SHIP_IMAGES[192]]}
        onDone={(p) => { setPlayer(p); setAuthView(null); }}
        onGoogle={onGoogle}
        onClose={() => setAuthView(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#04122b', width: '100%', height: '100%', overflow: 'hidden' },
  
  // HEADER YENİ TASARIM
  topBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 15, paddingTop: 45, paddingBottom: 15, zIndex: 99 },
  headerLeft: { flex: 1 },
  profileSection: { flexDirection: 'row', alignItems: 'center' },
  shieldIcon: { width: 46, height: 46, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  levelBadgeMini: { position: 'absolute', bottom: -2, right: -2, backgroundColor: '#FFD700', borderRadius: 8, paddingHorizontal: 4, paddingVertical: 1, borderWidth: 1, borderColor: '#000' },
  levelBadgeMiniText: { fontSize: 10, fontWeight: '900', color: '#000' },
  profileInfo: { justifyContent: 'center' },
  playerName: { color: '#fff', fontSize: 14, fontWeight: 'bold', textShadowColor: '#000', textShadowRadius: 3, textShadowOffset: { width: 1, height: 1 } },
  xpContainer: { marginTop: 4 },
  xpBarBg: { width: 62, height: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 5, overflow: 'hidden', borderWidth: 1, borderColor: '#00E5FF' },
  xpBarFill: { height: '100%', backgroundColor: '#00E5FF' },
  xpText: { color: '#fff', fontSize: 9, fontWeight: 'bold', marginTop: 2 },
  
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  currencyPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, paddingLeft: 4, paddingRight: 3, minHeight: 28, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', marginLeft: 8 },
  coinText: { color: '#F4D03F', fontSize: 13, fontWeight: '900', textShadowColor: 'rgba(244, 208, 63, 0.5)', textShadowRadius: 5, marginRight: 8 },
  diamondText: { color: '#00FF66', fontSize: 13, fontWeight: '900', textShadowColor: 'rgba(0, 255, 102, 0.5)', textShadowRadius: 5, marginRight: 8 },
  plusButton: { backgroundColor: '#00D150', width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },
  plusButtonText: { color: '#fff', fontWeight: '900', fontSize: 14, lineHeight: 16 },
  
  headerIcons: { flexDirection: 'row', marginLeft: 8 },
  headerIconButton: {},
  
  // YAN BARLAR
  leftSidebar: { position: 'absolute', left: 10, top: 120, zIndex: 90, gap: 10 },
  rightSidebar: { position: 'absolute', right: 10, top: 120, zIndex: 90, gap: 10, alignItems: 'flex-end' },
  sidebarBtn: { width: 58, height: 62 },
  sidebarBtnBg: { flex: 1, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderBottomWidth: 4, borderColor: '#6FB4E8', borderBottomColor: '#071A38', overflow: 'hidden' },
  sidebarShine: { position: 'absolute', top: 0, left: 0, right: 0, height: 22, backgroundColor: 'rgba(255,255,255,0.10)' },
  sidebarLabel: { color: '#fff', fontSize: 10, fontWeight: '800', textShadowColor: '#04122b', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } },
  sidebarBadge: { position: 'absolute', top: -5, right: -5, width: 18, height: 18, backgroundColor: '#E8362E', borderRadius: 9, borderWidth: 1.5, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  sidebarBadgeText: { color: '#fff', fontSize: 11, fontWeight: '900', lineHeight: 13 },
  
  rankNum: { color: '#FFE08A', fontSize: 12, fontWeight: '900' },

  gameArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  trackOuter: { width: 340, height: 540, justifyContent: 'center', alignItems: 'center', backgroundColor: 'transparent' },
  dashedPath: { position: 'absolute', width: 260, height: 460, borderRadius: 130, borderWidth: 4, borderColor: 'rgba(0, 255, 200, 0.7)', borderStyle: 'dashed', zIndex: 1, shadowColor: '#00FFC8', shadowOpacity: 0.8, shadowRadius: 10 },
  trackInner: { justifyContent: 'center', alignItems: 'center', zIndex: 5 },
  startArrows: { position: 'absolute', left: 2, top: '50%', marginTop: -20, justifyContent: 'center', alignItems: 'center', zIndex: 2 },
  arrowText: { color: '#00E5FF', fontSize: 22, fontWeight: '900', lineHeight: 20, textShadowColor: '#00E5FF', textShadowRadius: 10 },
  
  shipTouchArea: { width: 45, height: 45, justifyContent: 'center', alignItems: 'center' },
  
  gridContainer: { width: 140, height: 350, flexDirection: 'row', flexWrap: 'wrap' },
  gridCellBg: { width: 70, height: 70, justifyContent: 'center', alignItems: 'center' },
  
  emptySlot: { width: 45, height: 45, backgroundColor: 'rgba(0, 229, 255, 0.05)', borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(0, 229, 255, 0.2)', borderStyle: 'dashed' },
  emptyPlus: { color: 'rgba(0, 229, 255, 0.3)', fontSize: 24, fontWeight: 'bold' },
  
  glowEffect: { position: 'absolute', width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0,229,255,0.2)', shadowColor: '#00E5FF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 10 },
  
  strictImage: { position: 'absolute', width: 45, height: 45, resizeMode: 'contain', backgroundColor: 'transparent' },
  
  settingsSection: { marginBottom: 12, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(133,190,240,0.16)', padding: 15 },
  settingsSectionTitle: { color: '#fff', fontSize: 15.5, fontWeight: '800', marginBottom: 12 },
  settingsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  settingsLabel: { color: '#c3d4ec', fontSize: 14 },
  settingsValue: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  volumeControl: { flexDirection: 'row', alignItems: 'center' },
  volBtn: { backgroundColor: 'rgba(255,255,255,0.2)', width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  volBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', lineHeight: 22 },
  volText: { color: '#fff', fontSize: 14, fontWeight: 'bold', width: 24, textAlign: 'center' },

  ghostContainer: { width: 45, height: 45, justifyContent: 'center', alignItems: 'center' },
  ghostImage: { opacity: 0.3, tintColor: '#00E5FF' },
  
  chestContainer: { width: 60, height: 60, justifyContent: 'center', alignItems: 'center', zIndex: 20 },
  chestTouch: { width: 60, height: 60, justifyContent: 'center', alignItems: 'center' },

  badgeContainer: { position: 'absolute', top: -5, right: -5, width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFD700', borderWidth: 1, borderColor: '#000', justifyContent: 'center', alignItems: 'center', zIndex: 99 },
  badgeText: { color: '#000', fontSize: 10, fontWeight: '900' },

  // ALT BAR
  bottomBarContainer: { width: '100%', position: 'absolute', bottom: 0, zIndex: 2, paddingTop: 40, paddingBottom: 25 },
  bottomBarContent: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10, alignItems: 'flex-end', height: 80, gap: 6 },
  
  mainActionBtn: { height: 70 },
  mainActionBtnBg: { flex: 1, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#00E5FF' },
  mainActionLabel: { color: '#fff', fontSize: 11, fontWeight: '900', marginTop: 2 },
  mainActionLvl: { color: '#00E5FF', fontSize: 10, fontWeight: 'bold' },
  freeBadge: { position: 'absolute', top: -8, right: -10, backgroundColor: 'red', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, zIndex: 10, borderWidth: 1, borderColor: '#fff' },
  freeBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900' },

  boostCard: { flex: 1, backgroundColor: 'rgba(10, 25, 55, 0.9)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(0,229,255,0.3)', alignItems: 'center', padding: 5, height: 85, justifyContent: 'space-between' },
  boostTitle: { color: '#fff', fontSize: 9, fontWeight: '900', textAlign: 'center' },
  boostDuration: { color: '#00E5FF', fontSize: 8, fontWeight: 'bold' },
  buyBoostBtn: { width: '100%', borderRadius: 6, paddingVertical: 4, alignItems: 'center' },
  buyBoostText: { color: '#fff', fontSize: 10, fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 2, textShadowOffset: {width: 1, height: 1} },
  
  boostCardOn: { borderColor: '#FFC832' },
  boostLeft: { color: '#FFE08A', fontSize: 12, lineHeight: 13, fontVariant: ['tabular-nums'] },

  // MODALLAR
  goldBtn: { alignSelf: 'stretch', backgroundColor: '#FBC63A', borderBottomWidth: 3, borderBottomColor: '#A96F08', borderRadius: 13, paddingVertical: 11, paddingHorizontal: 12, alignItems: 'center' },
  goldBtnOff: { backgroundColor: 'rgba(4,14,34,0.55)', borderBottomColor: 'transparent' },
  goldBtnText: { color: '#3b2300', fontSize: 15, fontWeight: '800' },
  goldBtnOffText: { color: '#ffb4a8' },
  rowBtn: { alignSelf: 'center', minWidth: 92, paddingVertical: 9, marginLeft: 10 },
  
  shopItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(133,190,240,0.16)', padding: 11, marginBottom: 9 },
  shopItemImgBox: { width: 54, height: 54, backgroundColor: 'rgba(4,14,34,0.5)', borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  shopItemImage: { width: 46, height: 46, resizeMode: 'contain' },
  shopItemInfo: { flex: 1 },
  shopItemNote: { color: '#a9bddb', fontSize: 12.5, marginTop: 2 },
  shopItemLevel: { color: '#fff', fontSize: 15, fontWeight: '700' },
  
  questItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(133,190,240,0.16)', padding: 10, marginBottom: 9 },
  questIcon: { width: 50, height: 50, borderRadius: 13, marginRight: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(4,14,34,0.5)' },
  questTitle: { color: '#fff', fontSize: 14, fontWeight: '700' },
  questBarBg: { height: 7, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 4, overflow: 'hidden', marginTop: 6 },
  questBarFill: { height: '100%', backgroundColor: '#00E5FF', borderRadius: 4 },
  questMeta: { color: '#a9bddb', fontSize: 11.5, marginTop: 4 },
  questBtn: { width: 70, minHeight: 46, marginLeft: 10, borderRadius: 12, backgroundColor: 'rgba(4,14,34,0.5)', justifyContent: 'center', alignItems: 'center' },
  questBtnText: { color: '#fff', fontSize: 13, fontWeight: '900' },
  questBtnSub: { color: '#9fb6d6', fontSize: 10, fontWeight: 'bold' },
  


});