export enum GameMode {
  CLASSIC = 'classic', // Endless mode - moves only when clicked, as requested by user
  ARCADE = 'arcade',   // Time pressure mode - moves automatically and has a countdown timer
}

export type MalletType = 'wood' | 'squeaky' | 'gold';

export interface GameStats {
  score: number;
  highScore: number;
  hits: number;
  misses: number;
  maxCombo: number;
}

export interface Translation {
  title: string;
  subtitle: string;
  score: string;
  highScore: string;
  accuracy: string;
  combo: string;
  classicMode: string;
  arcadeMode: string;
  classicDesc: string;
  arcadeDesc: string;
  modeSelect: string;
  soundToggle: string;
  resetBtn: string;
  timeRemaining: string;
  gameOver: string;
  newRecord: string;
  playAgain: string;
  malletSelect: string;
  malletClassic: string;
  malletSqueaky: string;
  malletGold: string;
  missText: string;
  whackText: string;
  instructionText: string;
}

export const translations: Record<'ru' | 'en', Translation> = {
  ru: {
    title: 'Ударь Бобра!',
    subtitle: 'Классический аркадный автомат с бобрами',
    score: 'СЧЁТ',
    highScore: 'РЕКОРД',
    accuracy: 'Точность',
    combo: 'Комбо',
    classicMode: 'Режим «Классика»',
    arcadeMode: 'Режим «Аркада»',
    classicDesc: 'Бобёр ждет вашего удара. Идеально для тренировки!',
    arcadeDesc: 'Успей ударить за 30 секунд, бобры прыгают сами!',
    modeSelect: 'Выбор режима игры',
    soundToggle: 'Звуки',
    resetBtn: 'Сбросить рекорд',
    timeRemaining: 'ВРЕМЯ',
    gameOver: 'ИГРА ОКОНЧЕНА',
    newRecord: 'НОВЫЙ РЕКОРД!',
    playAgain: 'Играть снова',
    malletSelect: 'Выбери колотушку:',
    malletClassic: 'Деревянный молот',
    malletSqueaky: 'Писклявая пищалка',
    malletGold: 'Золотая кувалда',
    missText: 'Мимо!',
    whackText: 'БАЦ!',
    instructionText: 'Кликай по бобру, как только он покажется из норки!',
  },
  en: {
    title: 'Beaver Whacker!',
    subtitle: 'Classic arcade cabinet game',
    score: 'SCORE',
    highScore: 'HI-SCORE',
    accuracy: 'Accuracy',
    combo: 'Combo',
    classicMode: 'Classic Mode',
    arcadeMode: 'Arcade Mode',
    classicDesc: 'Beaver waits until whacked. Perfect for practice!',
    arcadeDesc: 'Whack as many as possible in 30s. They move automatically!',
    modeSelect: 'Select Game Mode',
    soundToggle: 'Sounds',
    resetBtn: 'Reset Record',
    timeRemaining: 'TIME',
    gameOver: 'GAME OVER',
    newRecord: 'NEW RECORD!',
    playAgain: 'Play Again',
    malletSelect: 'Choose your mallet:',
    malletClassic: 'Wooden Mallet',
    malletSqueaky: 'Squeaky Toy',
    malletGold: 'Golden Sledge',
    missText: 'Miss!',
    whackText: 'WHACK!',
    instructionText: 'Click the beaver as fast as you can when it pops up!',
  },
};
