import React, { useState } from 'react';
import { HunterProfile } from '../types/hunter';
import { HunterStorage } from '../services/hunterStorage';
import {
  convertWeightValue,
  generatePersonalizedProgram,
  toLbsFromDisplay,
} from '../services/programGenerator';
import { playSound } from '../utils/soundEffects';
import { HunterEmblem } from '../components/HunterEmblem';
import {
  Save,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Check,
  Shield,
} from 'lucide-react';

interface ProfileSettingsViewProps {
  profile: HunterProfile;
  onRefresh: () => void;
  onOpenAssessment?: () => void;
}

const ALL_EQUIPMENT = [
  'Bodyweight',
  'Dumbbells',
  'Resistance bands',
  'Barbell & Bench',
  'Pull-up bar',
  'Dip bars',
  'Gymnastic rings',
  'Full Gym Access',
  'Slant board',
  'Parallettes',
];

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  profile,
  onRefresh,
  onOpenAssessment,
}) => {
  const prefs = HunterStorage.getPreferences();
  const unit = prefs.weightUnit;

  const [formData, setFormData] = useState<HunterProfile>({ ...profile });
  const [currentWeightDisplay, setCurrentWeightDisplay] = useState<number>(() =>
    convertWeightValue(profile.currentWeightLbs, unit)
  );
  const [targetWeightDisplay, setTargetWeightDisplay] = useState<number>(() =>
    convertWeightValue(profile.targetWeightLbs, unit)
  );
  const [syncProgramOnSave, setSyncProgramOnSave] = useState<boolean>(true);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleChange = <K extends keyof HunterProfile>(field: K, val: HunterProfile[K]) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const handleEquipmentToggle = (item: string) => {
    playSound('click');
    const list = formData.availableEquipment || [];
    if (list.includes(item)) {
      const next = list.filter((i) => i !== item);
      handleChange('availableEquipment', next.length ? next : ['Bodyweight']);
    } else {
      handleChange('availableEquipment', [
        ...list.filter((i) => i !== 'Bodyweight'),
        item,
      ]);
    }
  };

  const handleRecalculateNutrition = () => {
    playSound('click');
    const curLbs = toLbsFromDisplay(currentWeightDisplay, unit);
    const tgtLbs = toLbsFromDisplay(targetWeightDisplay, unit);
    const protein = Math.max(110, Math.round(tgtLbs * 0.85));
    const goalStr = (formData.primaryObjective || '').toLowerCase();
    const calories = goalStr.includes('fat')
      ? Math.max(1650, Math.round(curLbs * 11))
      : goalStr.includes('strength')
      ? Math.max(1950, Math.round(curLbs * 13))
      : Math.max(1800, Math.round(curLbs * 12));

    setFormData((prev) => ({
      ...prev,
      dailyProteinTargetGrams: protein,
      dailyCaloriesTarget: calories,
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('quest_complete');

    const currentWeightLbs = toLbsFromDisplay(currentWeightDisplay, unit);
    const targetWeightLbs = toLbsFromDisplay(targetWeightDisplay, unit);

    const updatedProfile: HunterProfile = {
      ...formData,
      currentWeightLbs,
      targetWeightLbs,
      gymAccess: (formData.availableEquipment || []).some(
        (eq) => eq.includes('Gym') || eq.includes('Barbell')
      ),
    };

    HunterStorage.saveProfile(updatedProfile);

    if (syncProgramOnSave) {
      const currentProgram = HunterStorage.getTrainingProgram();
      const regenerated = generatePersonalizedProgram(
        updatedProfile,
        currentProgram.trainingDays?.length
          ? currentProgram.trainingDays
          : ['Mon', 'Tue', 'Thu', 'Fri']
      );
      HunterStorage.saveTrainingProgram(regenerated);
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 5000);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Profile Identity Banner */}
      <div className="bg-deep-system-gradient border border-[#29384A] rounded-[20px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <HunterEmblem rank={formData.currentRank} size={56} />
          <div className="space-y-1">
            <span className="system-label text-[#37B7FF]">Player Profile & Baselines</span>
            <h1 className="text-2xl font-bold text-[#F5F8FC]">
              {formData.name || 'Player'} · Rank {formData.currentRank}
            </h1>
            <p className="text-xs text-[#B7C3D2]">
              Update biometrics, nutrition anchors, and equipment. Changes apply across all modules immediately.
            </p>
          </div>
        </div>

        {onOpenAssessment && (
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onOpenAssessment();
            }}
            className="min-h-[44px] px-4 rounded-xl bg-[#151F2E] border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#37B7FF] flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <Shield className="w-4 h-4" />
            <span>Rank Assessment</span>
          </button>
        )}
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Identity & Biometrics */}
        <div className="bg-[#151F2E] border border-[#29384A] rounded-2xl p-5 sm:p-6 space-y-5">
          <span className="system-label text-[#8291A5] block">Identity & Biometrics</span>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Name or Preferred Identity
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] focus:border-[#37B7FF] text-sm text-[#F5F8FC] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Codename
              </label>
              <input
                type="text"
                value={formData.codename}
                onChange={(e) => handleChange('codename', e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] focus:border-[#37B7FF] text-sm font-mono text-[#F5F8FC] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">Age</label>
              <input
                type="number"
                min={13}
                max={95}
                value={formData.age}
                onChange={(e) => handleChange('age', parseInt(e.target.value, 10) || 28)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] focus:border-[#37B7FF] text-sm font-mono tabular-nums text-[#F5F8FC] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">Sex</label>
              <select
                value={formData.sex}
                onChange={(e) => handleChange('sex', e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#0D1420] border border-[#29384A] focus:border-[#37B7FF] text-sm text-[#F5F8FC] focus:outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs pt-2 border-t border-[#29384A]">
            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Height (ft / in)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={4}
                  max={7}
                  value={formData.heightFeet}
                  onChange={(e) => handleChange('heightFeet', parseInt(e.target.value, 10) || 5)}
                  className="w-1/2 h-11 px-3 rounded-xl bg-[#0D1420] border border-[#29384A] text-sm text-[#F5F8FC] font-mono tabular-nums text-center focus:outline-none"
                />
                <span className="text-[#8291A5]">ft</span>
                <input
                  type="number"
                  min={0}
                  max={11}
                  value={formData.heightInches}
                  onChange={(e) => handleChange('heightInches', parseInt(e.target.value, 10) || 0)}
                  className="w-1/2 h-11 px-3 rounded-xl bg-[#0D1420] border border-[#29384A] text-sm text-[#F5F8FC] font-mono tabular-nums text-center focus:outline-none"
                />
                <span className="text-[#8291A5]">in</span>
              </div>
            </div>

            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Current Weight ({unit})
              </label>
              <input
                type="number"
                step="0.5"
                value={currentWeightDisplay}
                onChange={(e) => setCurrentWeightDisplay(parseFloat(e.target.value) || 0)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] focus:border-[#37B7FF] text-sm text-[#F5F8FC] font-mono tabular-nums font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Target Weight ({unit})
              </label>
              <input
                type="number"
                step="0.5"
                value={targetWeightDisplay}
                onChange={(e) => setTargetWeightDisplay(parseFloat(e.target.value) || 0)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] focus:border-[#37B7FF] text-sm text-[#36D399] font-mono tabular-nums font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Estimated Body Fat (%)
              </label>
              <input
                type="number"
                min={5}
                max={50}
                value={formData.bodyFatPercentage}
                onChange={(e) =>
                  handleChange('bodyFatPercentage', parseInt(e.target.value, 10) || 20)
                }
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] focus:border-[#37B7FF] text-sm text-[#F5F8FC] font-mono tabular-nums focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Training, Nutrition & Recovery Targets */}
        <div className="bg-[#151F2E] border border-[#29384A] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="system-label text-[#8291A5]">
              Training & Fuel Calibration
            </span>
            <button
              type="button"
              onClick={handleRecalculateNutrition}
              className="min-h-[36px] px-3 rounded-lg bg-[#1C2B3D] border border-[#29384A] hover:border-[#37B7FF] text-xs font-semibold text-[#37B7FF] flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Recalculate Fuel Targets</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Session Duration (min)
              </label>
              <input
                type="number"
                min={15}
                max={90}
                value={formData.workoutDurationMinutes}
                onChange={(e) =>
                  handleChange('workoutDurationMinutes', parseInt(e.target.value, 10) || 30)
                }
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] text-sm text-[#F5F8FC] font-mono tabular-nums font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Protein Target (g/day)
              </label>
              <input
                type="number"
                min={80}
                max={320}
                value={formData.dailyProteinTargetGrams}
                onChange={(e) =>
                  handleChange('dailyProteinTargetGrams', parseInt(e.target.value, 10) || 160)
                }
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] text-sm text-[#36D399] font-mono tabular-nums font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Calorie Target (kcal)
              </label>
              <input
                type="number"
                min={1400}
                max={4500}
                value={formData.dailyCaloriesTarget}
                onChange={(e) =>
                  handleChange('dailyCaloriesTarget', parseInt(e.target.value, 10) || 2200)
                }
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] text-sm text-[#F5F8FC] font-mono tabular-nums font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Sleep Target (hours)
              </label>
              <input
                type="number"
                step="0.5"
                min={5}
                max={11}
                value={formData.sleepHoursTarget}
                onChange={(e) =>
                  handleChange('sleepHoursTarget', parseFloat(e.target.value) || 8)
                }
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] text-sm text-[#F5F8FC] font-mono tabular-nums font-bold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-[#29384A]">
            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Primary Objective
              </label>
              <input
                type="text"
                value={formData.primaryObjective}
                onChange={(e) => handleChange('primaryObjective', e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] text-sm text-[#F5F8FC] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[#B7C3D2] font-medium block mb-1.5">
                Injuries & Joint Notes
              </label>
              <input
                type="text"
                value={formData.injuriesAndLimitations || ''}
                onChange={(e) => handleChange('injuriesAndLimitations', e.target.value)}
                placeholder="e.g., Right shoulder tightness, knee sensitivity..."
                className="w-full h-11 px-3.5 rounded-xl bg-[#0D1420] border border-[#29384A] text-sm text-[#F5F8FC] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Equipment Selection */}
        <div className="bg-[#151F2E] border border-[#29384A] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="system-label text-[#8291A5]">Available Equipment</span>
            <span className="text-xs font-mono tabular-nums text-[#37B7FF]">
              {(formData.availableEquipment || []).length} selected
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {ALL_EQUIPMENT.map((eq) => {
              const active = (formData.availableEquipment || []).includes(eq);
              return (
                <button
                  type="button"
                  key={eq}
                  onClick={() => handleEquipmentToggle(eq)}
                  className={`min-h-[48px] p-3 rounded-xl border text-xs text-left transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-[#203B55] border-[#37B7FF] text-[#F5F8FC] font-semibold'
                      : 'bg-[#0D1420] border-[#29384A] text-[#B7C3D2] hover:border-[#37B7FF]/40'
                  }`}
                >
                  <span className="truncate">{eq}</span>
                  {active && <Check className="w-3.5 h-3.5 text-[#37B7FF] shrink-0" />}
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-3 pt-2 text-xs text-[#B7C3D2] cursor-pointer">
            <input
              type="checkbox"
              checked={syncProgramOnSave}
              onChange={(e) => setSyncProgramOnSave(e.target.checked)}
              className="w-4 h-4 rounded accent-[#1688E8]"
            />
            <span>
              Automatically align weekly training plan with updated equipment & duration
            </span>
          </label>
        </div>

        {/* Save & Next Action Bar */}
        <div className="space-y-3">
          {savedSuccess && (
            <div className="p-4 rounded-2xl bg-[#36D399]/15 border border-[#36D399]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#36D399]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Profile updated{syncProgramOnSave ? ' and training plan refreshed' : ''}.
                </span>
              </div>
              {onOpenAssessment && (
                <button
                  type="button"
                  onClick={onOpenAssessment}
                  className="text-xs font-semibold text-[#F5F8FC] hover:text-[#37B7FF] flex items-center gap-1 self-start sm:self-auto"
                >
                  <span>Proceed to Rank Assessment</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto min-h-[52px] px-8 rounded-[14px] bg-[#1688E8] hover:bg-[#37B7FF] text-[#F5F8FC] hover:text-[#070B12] text-sm font-semibold transition-all active:scale-[0.98] flex items-center justify-center gap-2 ml-auto"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>
    </div>
  );
};
