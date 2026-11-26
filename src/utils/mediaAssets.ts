import welcomeAwakeningBg from '../assets/images/welcome_awakening_bg_1795696552129.jpg';
import playerCardAvatar from '../assets/images/player_card_avatar_1795696552850.jpg';
import exerciseUpperStrength from '../assets/images/exercise_upper_strength_1795696553498.jpg';
import exercisePullCalisthenics from '../assets/images/exercise_pull_calisthenics_1795696553427.jpg';
import questCompleteCrest from '../assets/images/quest_complete_crest_1795696554620.jpg';

export const SYSTEM_MEDIA = {
  welcomeBg: welcomeAwakeningBg,
  playerAvatar: playerCardAvatar,
  upperStrength: exerciseUpperStrength,
  pullCalisthenics: exercisePullCalisthenics,
  completionCrest: questCompleteCrest,
};

export function getExerciseMedia(mediaType: 'upper_strength' | 'pull_calisthenics' | 'crest'): string {
  if (mediaType === 'pull_calisthenics') return exercisePullCalisthenics;
  if (mediaType === 'crest') return questCompleteCrest;
  return exerciseUpperStrength;
}
