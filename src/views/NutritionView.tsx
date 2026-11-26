import React, { useState } from 'react';
import { DailyNutritionLog, MealLogItem, HunterProfile, ProgressPhoto } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import { playSound } from '../utils/soundEffects';
import {
  Apple,
  Plus,
  Flame,
  Droplets,
  Scale,
  TrendingDown,
  Trash2,
  CheckCircle2,
  Camera,
  Image as ImageIcon,
  ShieldCheck,
  Lock
} from 'lucide-react';

interface NutritionViewProps {
  profile: HunterProfile;
  onRefresh: () => void;
}

const COMMON_FOODS = [
  { name: 'Chicken Breast (200g cooked)', calories: 330, protein: 62, carbs: 0, fat: 7 },
  { name: 'Eggs (3 large whole)', calories: 215, protein: 18, carbs: 1.5, fat: 15 },
  { name: 'Egg Whites (200g)', calories: 100, protein: 22, carbs: 1, fat: 0 },
  { name: 'Whey Protein Isolate (1 scoop)', calories: 130, protein: 27, carbs: 2, fat: 1 },
  { name: 'Greek Yogurt Non-fat (250g)', calories: 150, protein: 25, carbs: 9, fat: 0 },
  { name: 'Lean Ground Beef 93/7 (200g)', calories: 340, protein: 44, carbs: 0, fat: 16 },
  { name: 'White Rice (cooked 200g)', calories: 260, protein: 5, carbs: 58, fat: 0.5 },
  { name: 'Oatmeal (80g dry)', calories: 300, protein: 10, carbs: 54, fat: 5 },
  { name: 'Olive Oil (1 tbsp / 14g)', calories: 120, protein: 0, carbs: 0, fat: 14 }
];

export const NutritionView: React.FC<NutritionViewProps> = ({ profile, onRefresh }) => {
  const [nutritionLogs, setNutritionLogs] = useState<DailyNutritionLog[]>(HunterStorage.getNutrition());
  const today = new Date().toISOString().split('T')[0];

  const todayLog = nutritionLogs.find((l) => l.date === today) || {
    date: today,
    meals: [
      { mealType: 'breakfast', items: [] },
      { mealType: 'lunch', items: [] },
      { mealType: 'dinner', items: [] },
      { mealType: 'snack', items: [] }
    ],
    waterLiters: 2.5,
    bodyWeightLbs: profile.currentWeightLbs
  };

  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [selectedMealType, setSelectedMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('lunch');
  const [customFoodName, setCustomFoodName] = useState<string>('');
  const [customCal, setCustomCal] = useState<number>(300);
  const [customPro, setCustomPro] = useState<number>(30);
  const [customCarb, setCustomCarb] = useState<number>(25);
  const [customFat, setCustomFat] = useState<number>(8);

  const [waterLiters, setWaterLiters] = useState<number>(todayLog.waterLiters || 2.5);
  const [currentScaleWeight, setCurrentScaleWeight] = useState<number>(profile.currentWeightLbs);

  // Section 15 & 22: Progress Photographs Vault State
  const [photos, setPhotos] = useState<ProgressPhoto[]>(HunterStorage.getProgressPhotos());
  const [photoConsent, setPhotoConsent] = useState<boolean>(true);
  const [photoModalOpen, setPhotoModalOpen] = useState<boolean>(false);
  const [newPhotoPose, setNewPhotoPose] = useState<'front' | 'side' | 'back'>('front');
  const [newPhotoNote, setNewPhotoNote] = useState<string>('');
  const [newPhotoImage, setNewPhotoImage] = useState<string>('');

  // Totals for today
  let totalCal = 0;
  let totalPro = 0;
  let totalCarb = 0;
  let totalFat = 0;

  todayLog.meals.forEach((m) => {
    m.items.forEach((item) => {
      totalCal += item.calories;
      totalPro += item.proteinGrams;
      totalCarb += item.carbsGrams;
      totalFat += item.fatGrams;
    });
  });

  const targetCal = profile.dailyCaloriesTarget || 2350;
  const targetPro = profile.dailyProteinTargetGrams || 175;

  const handleAddFoodItem = (item: MealLogItem) => {
    playSound('quest_complete');
    const updatedMeals = todayLog.meals.map((m) => {
      if (m.mealType === selectedMealType) {
        return { ...m, items: [...m.items, item] };
      }
      return m;
    });

    const updatedToday: DailyNutritionLog = {
      ...todayLog,
      meals: updatedMeals,
      waterLiters
    };

    saveDayLog(updatedToday);
    setModalOpen(false);
  };

  const saveDayLog = (log: DailyNutritionLog) => {
    const existingIdx = nutritionLogs.findIndex((l) => l.date === log.date);
    let updated: DailyNutritionLog[];
    if (existingIdx >= 0) {
      updated = [...nutritionLogs];
      updated[existingIdx] = log;
    } else {
      updated = [log, ...nutritionLogs];
    }
    HunterStorage.saveNutrition(updated);
    setNutritionLogs(updated);
    HunterStorage.addXp(30);
    onRefresh();
  };

  const removeItem = (mealType: string, itemId: string) => {
    const updatedMeals = todayLog.meals.map((m) => {
      if (m.mealType === mealType) {
        return { ...m, items: m.items.filter((i) => i.id !== itemId) };
      }
      return m;
    });
    saveDayLog({ ...todayLog, meals: updatedMeals });
  };

  const handleUpdateWeight = () => {
    playSound('click');
    const p = HunterStorage.getProfile();
    p.currentWeightLbs = currentScaleWeight;
    HunterStorage.saveProfile(p);
    saveDayLog({ ...todayLog, bodyWeightLbs: currentScaleWeight });
    onRefresh();
  };

  const handleSavePhoto = () => {
    playSound('quest_complete');
    const newEntry: ProgressPhoto = {
      id: `photo-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      pose: newPhotoPose,
      imageUrl: newPhotoImage || '',
      weightLbs: currentScaleWeight,
      waistInches: profile.waistInches,
      bodyFatPercent: profile.bodyFatPercentage,
      notes: newPhotoNote || 'Standard progression check-in.'
    };
    HunterStorage.addProgressPhoto(newEntry);
    setPhotos(HunterStorage.getProgressPhotos());
    setPhotoModalOpen(false);
    setNewPhotoImage('');
    setNewPhotoNote('');
    HunterStorage.addXp(50);
    onRefresh();
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPhotoImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#34D399] uppercase tracking-wider">
              [ NUTRITION & BODY RECOMPOSITION ]
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400">Target Deficit with Protein Sparing</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white font-['Orbitron']">
            METABOLIC & RECOMPOSITION LAB
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Transitioning from {profile.currentWeightLbs} lbs (25% BF) to {profile.targetWeightLbs} lbs (&lt;15% BF). The objective is sustainable fat loss while preserving or building contractile myofibrillar tissue and joint integrity.
          </p>
        </div>
      </div>

      {/* Macro Tracking Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Calories Card */}
        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Calories</span>
            <Flame className="w-4 h-4 text-[#EF4444]" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {totalCal} <span className="text-xs text-slate-500 font-normal">/ {targetCal} kcal</span>
          </div>
          <div className="h-2 w-full bg-[#080B14] rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-[#EF4444] rounded-full transition-all"
              style={{ width: `${Math.min((totalCal / targetCal) * 100, 100)}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            {targetCal - totalCal > 0 ? `${targetCal - totalCal} kcal remaining` : 'Target reached'}
          </div>
        </div>

        {/* Protein Card */}
        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Protein</span>
            <span className="text-xs text-[#38BDF8] font-bold">175g Anchor</span>
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {totalPro} <span className="text-xs text-slate-500 font-normal">/ {targetPro} g</span>
          </div>
          <div className="h-2 w-full bg-[#080B14] rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-[#38BDF8] rounded-full transition-all"
              style={{ width: `${Math.min((totalPro / targetPro) * 100, 100)}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            {Math.round((totalPro / targetPro) * 100)}% of daily synthesis goal
          </div>
        </div>

        {/* Hydration Card */}
        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Hydration</span>
            <Droplets className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {waterLiters} <span className="text-xs text-slate-500 font-normal">/ 3.5 L</span>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => {
                const next = Math.round((waterLiters + 0.5) * 10) / 10;
                setWaterLiters(next);
                saveDayLog({ ...todayLog, waterLiters: next });
              }}
              className="px-3 py-1 bg-[#080B14] hover:bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-slate-300"
            >
              +0.5L Water
            </button>
          </div>
        </div>

        {/* Weight Recomp Tracker */}
        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Scale Weight</span>
            <Scale className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              value={currentScaleWeight}
              onChange={(e) => setCurrentScaleWeight(parseFloat(e.target.value) || 225)}
              className="w-24 px-2 py-1 rounded-lg bg-[#080B14] border border-slate-700 font-mono text-xl font-bold text-white text-center focus:outline-none focus:border-[#34D399]"
            />
            <button
              onClick={handleUpdateWeight}
              className="px-2.5 py-1 text-xs font-mono bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200"
            >
              Update
            </button>
          </div>
          <div className="text-[11px] text-[#34D399] font-mono flex items-center gap-1">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Target: 205 lbs ({Math.max(0, currentScaleWeight - 205).toFixed(1)} lbs to go)</span>
          </div>
        </div>
      </div>

      {/* Waist Circumference & Recomposition Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-slate-400 font-mono text-[10px] uppercase">Waist Circumference</div>
            <div className="text-xl font-bold font-mono text-white mt-0.5">
              {profile.waistInches || 38.0} <span className="text-xs text-slate-500">INCHES</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Target: 32.0–34.0 inches
            </div>
          </div>
          <span className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-[#38BDF8] text-xs font-mono">
            -0.5&quot; month
          </span>
        </div>

        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-slate-400 font-mono text-[10px] uppercase">7-Day Rolling Average</div>
            <div className="text-xl font-bold font-mono text-white mt-0.5">
              224.2 <span className="text-xs text-slate-500">LBS</span>
            </div>
            <div className="text-[11px] text-[#34D399] mt-0.5 flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5" />
              <span>-0.8 lbs/week deficit pace</span>
            </div>
          </div>
          <span className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-[#34D399] text-xs font-mono">
            Optimal
          </span>
        </div>

        <div className="bg-[#101629] border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-slate-400 font-mono text-[10px] uppercase">Estimated Body Fat</div>
            <div className="text-xl font-bold font-mono text-white mt-0.5">
              {profile.bodyFatPercentage}% <span className="text-xs text-slate-500">BF</span>
            </div>
            <div className="text-[11px] text-[#A78BFA] mt-0.5">
              SS Target: &lt;15.0%
            </div>
          </div>
          <span className="p-3 rounded-xl bg-[#080B14] border border-slate-800 text-[#A78BFA] text-xs font-mono">
            Recomp
          </span>
        </div>
      </div>

      {/* Meals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((mealType) => {
          const meal = todayLog.meals.find((m) => m.mealType === mealType);
          const mealItems = meal ? meal.items : [];
          const mealCals = mealItems.reduce((acc, i) => acc + i.calories, 0);
          const mealPro = mealItems.reduce((acc, i) => acc + i.proteinGrams, 0);

          return (
            <div
              key={mealType}
              className="bg-[#101629] border border-slate-800 rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white capitalize font-['Orbitron']">
                    {mealType}
                  </h3>
                  <div className="text-xs font-mono text-slate-400 mt-0.5">
                    {mealCals} kcal · {mealPro}g protein
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedMealType(mealType);
                    setModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#080B14] hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300"
                >
                  <Plus className="w-3.5 h-3.5 text-[#34D399]" />
                  <span>Log Food</span>
                </button>
              </div>

              <div className="space-y-1.5 min-h-[60px]">
                {mealItems.length === 0 ? (
                  <div className="text-xs text-slate-600 italic py-3 text-center">
                    No items logged for {mealType}.
                  </div>
                ) : (
                  mealItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#080B14] border border-slate-800/80 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-200">{item.name}</div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {item.calories} kcal · {item.proteinGrams}g P · {item.carbsGrams}g C · {item.fatGrams}g F
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(mealType, item.id)}
                        className="text-slate-600 hover:text-red-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Section 15 & 22: Physique Transformation & Progress Photograph Vault */}
      <div className="bg-[#101629] border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#A78BFA] uppercase tracking-wider">
                [ SECTION 15 & 22: PHYSIQUE TRANSFORMATION VAULT ]
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">Consent-Governed Historical Record</span>
            </div>
            <h3 className="text-lg font-bold text-white font-['Orbitron']">
              PROGRESS PHOTOGRAPHS & BODY COMPOSITION
            </h3>
            <p className="text-xs text-slate-400">
              Visual transformation records stored locally on your device with explicit consent. Compare posture, muscular density, and body-fat reduction.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer bg-[#080B14] px-3 py-1.5 rounded-lg border border-slate-800">
              <ShieldCheck className="w-4 h-4 text-[#34D399]" />
              <span>Consent Active</span>
              <input
                type="checkbox"
                checked={photoConsent}
                onChange={(e) => setPhotoConsent(e.target.checked)}
                className="rounded text-[#8B5CF6]"
              />
            </label>

            {photoConsent && (
              <button
                onClick={() => { playSound('click'); setPhotoModalOpen(true); }}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-md shadow-[#8B5CF6]/20"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Log Photograph</span>
              </button>
            )}
          </div>
        </div>

        {photoConsent ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="p-4 rounded-xl bg-[#080B14] border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#38BDF8] uppercase font-bold">{photo.pose} Pose</span>
                    <span className="text-slate-500">{photo.date}</span>
                  </div>

                  <div className="h-44 w-full bg-[#101629] rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center relative group">
                    {photo.imageUrl ? (
                      <img src={photo.imageUrl} alt={photo.pose} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-600 gap-1.5">
                        <ImageIcon className="w-8 h-8 opacity-40 text-[#8B5CF6]" />
                        <span className="text-[11px] font-mono text-slate-400">Baseline Silhouette Logged</span>
                        <span className="text-[10px] text-slate-600">{photo.weightLbs} lbs · {photo.bodyFatPercent}% BF</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-1 text-center text-[10px] font-mono text-slate-400 bg-[#101629] p-2 rounded-lg">
                    <div>
                      <div className="text-slate-500">Weight</div>
                      <div className="text-slate-200 font-bold">{photo.weightLbs} lbs</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Waist</div>
                      <div className="text-slate-200 font-bold">{photo.waistInches || profile.waistInches}&quot;</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Body Fat</div>
                      <div className="text-slate-200 font-bold">{photo.bodyFatPercent || profile.bodyFatPercentage}%</div>
                    </div>
                  </div>

                  {photo.notes && (
                    <p className="text-[11px] text-slate-400 leading-relaxed italic">
                      &quot;{photo.notes}&quot;
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-8 text-center space-y-3 bg-[#080B14] rounded-xl border border-slate-800 text-slate-400">
            <Lock className="w-6 h-6 mx-auto text-slate-500" />
            <div className="text-xs font-mono">Progress photographs disabled per user privacy consent.</div>
            <p className="text-[11px] max-w-md mx-auto text-slate-500">
              Enable the consent toggle above if you voluntarily choose to record visual body recomposition photos locally on this device.
            </p>
          </div>
        )}
      </div>

      {/* Progress Photo Upload Modal */}
      {photoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setPhotoModalOpen(false)} />
          <div className="relative w-full max-w-md bg-[#101629] border border-slate-700 rounded-2xl p-6 space-y-5 shadow-2xl z-10">
            <div className="space-y-1">
              <span className="text-xs font-mono text-[#A78BFA] uppercase">Physique Check-In</span>
              <h3 className="text-lg font-bold text-white font-['Orbitron']">
                Record Progress Photograph
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Pose Perspective</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['front', 'side', 'back'] as const).map((pose) => (
                    <button
                      key={pose}
                      type="button"
                      onClick={() => setNewPhotoPose(pose)}
                      className={`py-2 rounded-xl border font-mono capitalize text-xs transition-all ${
                        newPhotoPose === pose
                          ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-white font-bold'
                          : 'bg-[#080B14] border-slate-800 text-slate-400'
                      }`}
                    >
                      {pose} Pose
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Upload Photo File (Saved locally in device storage)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-mono file:bg-[#8B5CF6] file:text-white hover:file:bg-[#7C3AED]"
                />
              </div>

              {newPhotoImage && (
                <div className="h-32 w-full rounded-xl overflow-hidden border border-slate-800 bg-[#080B14]">
                  <img src={newPhotoImage} alt="Preview" className="h-full w-full object-cover" />
                </div>
              )}

              <div>
                <label className="text-slate-400 block mb-1">Check-In Notes</label>
                <textarea
                  value={newPhotoNote}
                  onChange={(e) => setNewPhotoNote(e.target.value)}
                  placeholder="e.g. Waist tightening, lat flare visible, lower belly fat receding..."
                  className="w-full h-18 px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPhotoModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePhoto}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold font-mono tracking-wider text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-md shadow-[#8B5CF6]/30"
                >
                  COMMIT TO VAULT
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Food Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[#101629] border border-slate-700 rounded-2xl p-6 space-y-5 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
            <div className="space-y-1">
              <span className="text-xs font-mono text-[#34D399] uppercase">Nutritional Database</span>
              <h3 className="text-lg font-bold text-white font-['Orbitron'] capitalize">
                Log to {selectedMealType}
              </h3>
            </div>

            {/* Quick Common Foods Selector */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400 uppercase">Quick Add from Database</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {COMMON_FOODS.map((food, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      handleAddFoodItem({
                        id: `item-${Date.now()}-${idx}`,
                        name: food.name,
                        calories: food.calories,
                        proteinGrams: food.protein,
                        carbsGrams: food.carbs,
                        fatGrams: food.fat
                      })
                    }
                    className="p-2.5 rounded-xl bg-[#080B14] border border-slate-800 hover:border-[#34D399] text-left transition-colors"
                  >
                    <div className="text-xs font-semibold text-slate-200 truncate">{food.name}</div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                      {food.calories} kcal · {food.protein}g protein
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Entry Form */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <label className="text-xs font-mono text-slate-400 uppercase">Or Custom Macro Entry</label>
              <div>
                <input
                  type="text"
                  placeholder="Food description (e.g. Salmon fillet + sweet potato)"
                  value={customFoodName}
                  onChange={(e) => setCustomFoodName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080B14] border border-slate-700 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-4 gap-2 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Calories</label>
                  <input
                    type="number"
                    value={customCal}
                    onChange={(e) => setCustomCal(parseInt(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#080B14] border border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Protein (g)</label>
                  <input
                    type="number"
                    value={customPro}
                    onChange={(e) => setCustomPro(parseInt(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#080B14] border border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Carbs (g)</label>
                  <input
                    type="number"
                    value={customCarb}
                    onChange={(e) => setCustomCarb(parseInt(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#080B14] border border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Fat (g)</label>
                  <input
                    type="number"
                    value={customFat}
                    onChange={(e) => setCustomFat(parseInt(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#080B14] border border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!customFoodName) return;
                  handleAddFoodItem({
                    id: `item-${Date.now()}`,
                    name: customFoodName,
                    calories: customCal,
                    proteinGrams: customPro,
                    carbsGrams: customCarb,
                    fatGrams: customFat
                  });
                }}
                className="w-full py-2.5 rounded-xl text-xs font-bold font-mono text-slate-950 bg-[#34D399] hover:bg-[#10b981] transition-all"
              >
                LOG CUSTOM MEAL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
