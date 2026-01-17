'use client';

// ============================================
// VividPage AI - Prompt Builder Component
// AI 이미지/영상 생성을 위한 상세 프롬프트 빌더
// ============================================

import React, { useState, useCallback } from 'react';
import {
  ImageIcon,
  Video,
  Sparkles,
  Loader2,
  User,
  UserX,
  Wand2,
  Check,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Play,
  Sun,
  Moon,
  Camera,
  Palette,
  Settings2,
  Zap,
} from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { useKlingGeneration } from '@/lib/kling-ai/hooks';
import { GenerationProgress } from '@/components/ui/GenerationProgress';

// ============================================
// Types
// ============================================

type MediaType = 'image' | 'video';
type AspectRatio = '16:9' | '9:16' | '1:1';

interface PromptBuilderProps {
  onComplete?: (result: { url: string; type: MediaType }) => void;
  onApplyToComponent?: (url: string, type: MediaType, sectionIndex?: number, componentIndex?: number) => void;
}

// ============================================
// Option Presets
// ============================================

const STYLE_PRESETS = [
  { id: 'cinematic', name: '시네마틱', keywords: ['cinematic', 'film grain', 'dramatic lighting', 'movie scene'] },
  { id: 'anime', name: '애니메이션', keywords: ['anime style', 'Studio Ghibli', 'Japanese animation', 'hand-drawn'] },
  { id: 'realistic', name: '사실적', keywords: ['photorealistic', 'ultra realistic', '8K', 'high detail'] },
  { id: 'fantasy', name: '판타지', keywords: ['fantasy', 'magical', 'ethereal', 'mystical'] },
  { id: 'minimal', name: '미니멀', keywords: ['minimalist', 'clean', 'simple', 'modern'] },
  { id: 'vintage', name: '빈티지', keywords: ['vintage', 'retro', 'nostalgic', 'film photography'] },
  { id: 'commercial', name: '광고/제품', keywords: ['commercial', 'product photography', 'studio lighting'] },
  { id: 'artistic', name: '예술적', keywords: ['artistic', 'abstract', 'creative', 'unique composition'] },
];

const CAMERA_ANGLES = [
  { id: 'eye_level', name: '눈높이', keywords: ['eye level shot'] },
  { id: 'low_angle', name: '로우앵글', keywords: ['low angle shot', 'looking up'] },
  { id: 'high_angle', name: '하이앵글', keywords: ['high angle shot', 'looking down'] },
  { id: 'birds_eye', name: '버즈아이', keywords: ['bird\'s eye view', 'top down', 'overhead shot'] },
  { id: 'dutch', name: '더치앵글', keywords: ['dutch angle', 'tilted frame'] },
  { id: 'close_up', name: '클로즈업', keywords: ['close up shot', 'detailed view'] },
  { id: 'wide', name: '와이드샷', keywords: ['wide shot', 'establishing shot', 'full scene'] },
  { id: 'medium', name: '미디엄샷', keywords: ['medium shot', 'waist up'] },
];

const CAMERA_MOVEMENTS = [
  { id: 'static', name: '고정', keywords: ['static shot', 'locked camera'] },
  { id: 'pan', name: '팬 (좌우)', keywords: ['smooth pan', 'horizontal camera movement'] },
  { id: 'tilt', name: '틸트 (상하)', keywords: ['tilt shot', 'vertical camera movement'] },
  { id: 'zoom_in', name: '줌 인', keywords: ['slow zoom in', 'push in'] },
  { id: 'zoom_out', name: '줌 아웃', keywords: ['slow zoom out', 'pull out'] },
  { id: 'dolly', name: '돌리', keywords: ['dolly shot', 'tracking shot', 'forward movement'] },
  { id: 'orbit', name: '오빗 (회전)', keywords: ['orbit shot', '360 rotation', 'circular movement'] },
  { id: 'crane', name: '크레인', keywords: ['crane shot', 'ascending', 'descending movement'] },
];

const LIGHTING_OPTIONS = [
  { id: 'natural', name: '자연광', keywords: ['natural lighting', 'soft daylight'] },
  { id: 'golden', name: '골든아워', keywords: ['golden hour', 'warm sunset light', 'magic hour'] },
  { id: 'blue', name: '블루아워', keywords: ['blue hour', 'twilight', 'cool ambient'] },
  { id: 'studio', name: '스튜디오', keywords: ['studio lighting', 'professional lighting', 'soft box'] },
  { id: 'dramatic', name: '드라마틱', keywords: ['dramatic lighting', 'high contrast', 'chiaroscuro'] },
  { id: 'backlit', name: '역광', keywords: ['backlit', 'silhouette', 'rim light'] },
  { id: 'neon', name: '네온', keywords: ['neon lights', 'cyberpunk lighting', 'colorful glow'] },
  { id: 'candlelight', name: '촛불/따뜻한', keywords: ['candlelight', 'warm glow', 'intimate lighting'] },
];

const COLOR_MOODS = [
  { id: 'vibrant', name: '비비드', keywords: ['vibrant colors', 'saturated', 'bold colors'] },
  { id: 'muted', name: '차분한', keywords: ['muted colors', 'desaturated', 'subtle tones'] },
  { id: 'warm', name: '따뜻한', keywords: ['warm tones', 'orange and red hues', 'cozy'] },
  { id: 'cool', name: '차가운', keywords: ['cool tones', 'blue and green hues', 'calm'] },
  { id: 'mono', name: '모노톤', keywords: ['monochromatic', 'single color scheme'] },
  { id: 'pastel', name: '파스텔', keywords: ['pastel colors', 'soft colors', 'dreamy'] },
  { id: 'dark', name: '다크', keywords: ['dark mood', 'low key', 'shadows'] },
  { id: 'high_key', name: '밝은', keywords: ['high key', 'bright', 'airy', 'light'] },
];

const TIME_OF_DAY = [
  { id: 'dawn', name: '새벽', keywords: ['dawn', 'early morning', 'sunrise'] },
  { id: 'morning', name: '아침', keywords: ['morning light', 'bright day'] },
  { id: 'noon', name: '정오', keywords: ['midday', 'harsh sunlight', 'noon'] },
  { id: 'afternoon', name: '오후', keywords: ['afternoon', 'warm daylight'] },
  { id: 'sunset', name: '일몰', keywords: ['sunset', 'dusk', 'evening glow'] },
  { id: 'night', name: '밤', keywords: ['night time', 'darkness', 'nocturnal'] },
];

const SCENE_SETTINGS = [
  { id: 'indoor', name: '실내', keywords: ['indoor', 'interior'] },
  { id: 'outdoor', name: '실외', keywords: ['outdoor', 'exterior'] },
  { id: 'studio', name: '스튜디오', keywords: ['studio background', 'plain background'] },
  { id: 'nature', name: '자연', keywords: ['nature', 'natural environment', 'outdoors'] },
  { id: 'urban', name: '도시', keywords: ['urban', 'city', 'metropolitan'] },
  { id: 'abstract', name: '추상적 배경', keywords: ['abstract background', 'gradient', 'particles'] },
];

const MOTION_INTENSITY = [
  { id: 'subtle', name: '미세한', keywords: ['subtle movement', 'gentle motion', 'barely moving'] },
  { id: 'moderate', name: '보통', keywords: ['moderate motion', 'natural movement'] },
  { id: 'dynamic', name: '역동적', keywords: ['dynamic motion', 'energetic', 'fast movement'] },
  { id: 'slow_mo', name: '슬로우모션', keywords: ['slow motion', 'time slowed', 'dramatic slow'] },
];

// ============================================
// PromptBuilder Component
// ============================================

export function PromptBuilder({ onComplete, onApplyToComponent }: PromptBuilderProps) {
  // Basic settings
  const [mediaType, setMediaType] = useState<MediaType>('video');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [duration, setDuration] = useState<5 | 10>(5);

  // Style settings
  const [selectedStyles, setSelectedStyles] = useState<string[]>(['cinematic']);
  const [includesPerson, setIncludesPerson] = useState<boolean>(false);

  // Advanced settings
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [cameraAngle, setCameraAngle] = useState<string>('eye_level');
  const [cameraMovement, setCameraMovement] = useState<string>('static');
  const [lighting, setLighting] = useState<string>('natural');
  const [colorMood, setColorMood] = useState<string>('vibrant');
  const [timeOfDay, setTimeOfDay] = useState<string>('');
  const [sceneSetting, setSceneSetting] = useState<string>('');
  const [motionIntensity, setMotionIntensity] = useState<string>('moderate');

  // Prompt settings
  const [userDescription, setUserDescription] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [negativePrompt, setNegativePrompt] = useState<string>('');
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [promptExplanation, setPromptExplanation] = useState<string | null>(null);

  // Generation state
  const {
    generate: generateWithKling,
    isGenerating,
    progressInfo,
    result: generationResult,
    error: generationError,
    clearResult,
  } = useKlingGeneration();

  // Toggle style selection (max 3)
  const toggleStyle = useCallback((styleId: string) => {
    setSelectedStyles(prev => {
      if (prev.includes(styleId)) {
        return prev.filter(s => s !== styleId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), styleId];
      }
      return [...prev, styleId];
    });
    setGeneratedPrompt(null);
  }, []);

  // Collect all selected options
  const collectKeywords = useCallback(() => {
    const keywords: string[] = [];

    // Styles
    selectedStyles.forEach(id => {
      const style = STYLE_PRESETS.find(s => s.id === id);
      if (style) keywords.push(...style.keywords);
    });

    // Camera angle
    const angle = CAMERA_ANGLES.find(a => a.id === cameraAngle);
    if (angle) keywords.push(...angle.keywords);

    // Camera movement (video only)
    if (mediaType === 'video') {
      const movement = CAMERA_MOVEMENTS.find(m => m.id === cameraMovement);
      if (movement) keywords.push(...movement.keywords);

      const motion = MOTION_INTENSITY.find(m => m.id === motionIntensity);
      if (motion) keywords.push(...motion.keywords);
    }

    // Lighting
    const light = LIGHTING_OPTIONS.find(l => l.id === lighting);
    if (light) keywords.push(...light.keywords);

    // Color mood
    const color = COLOR_MOODS.find(c => c.id === colorMood);
    if (color) keywords.push(...color.keywords);

    // Time of day
    if (timeOfDay) {
      const time = TIME_OF_DAY.find(t => t.id === timeOfDay);
      if (time) keywords.push(...time.keywords);
    }

    // Scene setting
    if (sceneSetting) {
      const scene = SCENE_SETTINGS.find(s => s.id === sceneSetting);
      if (scene) keywords.push(...scene.keywords);
    }

    return keywords;
  }, [selectedStyles, cameraAngle, cameraMovement, lighting, colorMood, timeOfDay, sceneSetting, motionIntensity, mediaType]);

  // Generate AI prompt
  const handleGeneratePrompt = useCallback(async () => {
    if (!userDescription.trim()) return;

    setIsGeneratingPrompt(true);

    try {
      const styleKeywords = collectKeywords();

      const response = await fetch('/api/ai/prompt/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: userDescription,
          mediaType,
          aspectRatio,
          duration: mediaType === 'video' ? duration : undefined,
          styleKeywords,
          includesPerson,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setGeneratedPrompt(data.prompt);
        setNegativePrompt(data.negativePrompt || 'blurry, low quality, distorted, watermark, text');
        setPromptExplanation(data.explanation);
      } else {
        console.error('Prompt generation failed:', data.error);
      }
    } catch (error) {
      console.error('Prompt generation error:', error);
    } finally {
      setIsGeneratingPrompt(false);
    }
  }, [userDescription, mediaType, aspectRatio, duration, collectKeywords, includesPerson]);

  // Generate media with Kling AI
  const handleGenerate = useCallback(async () => {
    if (!generatedPrompt) return;

    const callbacks = {
      onComplete: (result: { url: string; duration?: number }) => {
        onComplete?.({ url: result.url, type: mediaType });
      },
      onError: (error: string) => {
        console.error('Generation error:', error);
      },
    };

    if (mediaType === 'image') {
      await generateWithKling(
        {
          type: 'text-to-image',
          prompt: generatedPrompt,
          negativePrompt,
          aspectRatio,
        },
        callbacks
      );
    } else {
      await generateWithKling(
        {
          type: 'text-to-video',
          prompt: generatedPrompt,
          negativePrompt,
          aspectRatio,
          duration,
          mode: 'std',
        },
        callbacks
      );
    }
  }, [generatedPrompt, negativePrompt, mediaType, aspectRatio, duration, generateWithKling, onComplete]);

  // Reset all
  const handleReset = useCallback(() => {
    setUserDescription('');
    setGeneratedPrompt(null);
    setNegativePrompt('');
    setPromptExplanation(null);
    clearResult();
  }, [clearResult]);

  // Option Chip component
  const OptionChip = ({
    selected,
    onClick,
    children
  }: {
    selected: boolean;
    onClick: () => void;
    children: React.ReactNode;
  }) => (
    <button
      onClick={onClick}
      className={cn(
        'px-2.5 py-1.5 text-xs rounded-full border transition-all whitespace-nowrap',
        selected
          ? 'border-brand-500 bg-brand-50 text-brand-600 font-medium'
          : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
      )}
    >
      {children}
    </button>
  );

  return (
    <div className="h-full overflow-y-auto custom-scrollbar">
      {/* Step 1: Basic Settings */}
      <div className="py-4 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center">1</span>
          기본 설정
        </h3>

        {/* Media Type */}
        <div className="mb-3">
          <label className="text-xs text-gray-500 mb-1.5 block">미디어 타입</label>
          <div className="flex gap-2">
            <button
              onClick={() => { setMediaType('image'); setGeneratedPrompt(null); }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all',
                mediaType === 'image'
                  ? 'bg-brand-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <ImageIcon className="w-4 h-4" />
              이미지
            </button>
            <button
              onClick={() => { setMediaType('video'); setGeneratedPrompt(null); }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all',
                mediaType === 'video'
                  ? 'bg-brand-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <Video className="w-4 h-4" />
              비디오
            </button>
          </div>
        </div>

        {/* Aspect Ratio & Duration Row */}
        <div className="flex gap-3">
          {/* Aspect Ratio */}
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1.5 block">비율</label>
            <div className="flex gap-1">
              {(['16:9', '9:16', '1:1'] as const).map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => { setAspectRatio(ratio); setGeneratedPrompt(null); }}
                  className={cn(
                    'flex-1 py-1.5 text-xs rounded-lg border transition-all',
                    aspectRatio === ratio
                      ? 'border-brand-500 bg-brand-50 text-brand-600'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  )}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          {/* Video Duration */}
          {mediaType === 'video' && (
            <div className="w-24">
              <label className="text-xs text-gray-500 mb-1.5 block">길이</label>
              <div className="flex gap-1">
                {([5, 10] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => { setDuration(d); setGeneratedPrompt(null); }}
                    className={cn(
                      'flex-1 py-1.5 text-xs rounded-lg border transition-all',
                      duration === d
                        ? 'border-brand-500 bg-brand-50 text-brand-600'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    )}
                  >
                    {d}초
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Step 2: Style Settings */}
      <div className="py-4 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center">2</span>
          스타일
          <span className="text-xs text-gray-400 font-normal ml-auto">최대 3개</span>
        </h3>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {STYLE_PRESETS.map((style) => (
            <OptionChip
              key={style.id}
              selected={selectedStyles.includes(style.id)}
              onClick={() => toggleStyle(style.id)}
            >
              {selectedStyles.includes(style.id) && <Check className="w-3 h-3 inline mr-1" />}
              {style.name}
            </OptionChip>
          ))}
        </div>

        {/* Person Toggle */}
        <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            {includesPerson ? <User className="w-4 h-4 text-brand-500" /> : <UserX className="w-4 h-4 text-gray-400" />}
            <span className="text-sm text-gray-700">인물 포함</span>
          </div>
          <button
            onClick={() => { setIncludesPerson(!includesPerson); setGeneratedPrompt(null); }}
            className={cn(
              'w-9 h-5 rounded-full transition-colors relative',
              includesPerson ? 'bg-brand-500' : 'bg-gray-300'
            )}
          >
            <div className={cn(
              'w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm',
              includesPerson ? 'translate-x-[18px]' : 'translate-x-1'
            )} />
          </button>
        </div>
      </div>

      {/* Step 3: Advanced Settings (Collapsible) */}
      <div className="border-b border-gray-100">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
        >
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-gray-400" />
            고급 설정
          </h3>
          {showAdvanced ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>

        {showAdvanced && (
          <div className="px-4 pb-4 space-y-4">
            {/* Camera Angle */}
            <div>
              <label className="text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                <Camera className="w-3 h-3" /> 카메라 앵글
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CAMERA_ANGLES.map((angle) => (
                  <OptionChip
                    key={angle.id}
                    selected={cameraAngle === angle.id}
                    onClick={() => { setCameraAngle(angle.id); setGeneratedPrompt(null); }}
                  >
                    {angle.name}
                  </OptionChip>
                ))}
              </div>
            </div>

            {/* Camera Movement (video only) */}
            {mediaType === 'video' && (
              <div>
                <label className="text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                  <Play className="w-3 h-3" /> 카메라 움직임
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CAMERA_MOVEMENTS.map((movement) => (
                    <OptionChip
                      key={movement.id}
                      selected={cameraMovement === movement.id}
                      onClick={() => { setCameraMovement(movement.id); setGeneratedPrompt(null); }}
                    >
                      {movement.name}
                    </OptionChip>
                  ))}
                </div>
              </div>
            )}

            {/* Motion Intensity (video only) */}
            {mediaType === 'video' && (
              <div>
                <label className="text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> 움직임 강도
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {MOTION_INTENSITY.map((motion) => (
                    <OptionChip
                      key={motion.id}
                      selected={motionIntensity === motion.id}
                      onClick={() => { setMotionIntensity(motion.id); setGeneratedPrompt(null); }}
                    >
                      {motion.name}
                    </OptionChip>
                  ))}
                </div>
              </div>
            )}

            {/* Lighting */}
            <div>
              <label className="text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                <Sun className="w-3 h-3" /> 조명
              </label>
              <div className="flex flex-wrap gap-1.5">
                {LIGHTING_OPTIONS.map((light) => (
                  <OptionChip
                    key={light.id}
                    selected={lighting === light.id}
                    onClick={() => { setLighting(light.id); setGeneratedPrompt(null); }}
                  >
                    {light.name}
                  </OptionChip>
                ))}
              </div>
            </div>

            {/* Color Mood */}
            <div>
              <label className="text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                <Palette className="w-3 h-3" /> 색감
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COLOR_MOODS.map((color) => (
                  <OptionChip
                    key={color.id}
                    selected={colorMood === color.id}
                    onClick={() => { setColorMood(color.id); setGeneratedPrompt(null); }}
                  >
                    {color.name}
                  </OptionChip>
                ))}
              </div>
            </div>

            {/* Time of Day */}
            <div>
              <label className="text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                <Moon className="w-3 h-3" /> 시간대 (선택)
              </label>
              <div className="flex flex-wrap gap-1.5">
                <OptionChip
                  selected={!timeOfDay}
                  onClick={() => { setTimeOfDay(''); setGeneratedPrompt(null); }}
                >
                  자동
                </OptionChip>
                {TIME_OF_DAY.map((time) => (
                  <OptionChip
                    key={time.id}
                    selected={timeOfDay === time.id}
                    onClick={() => { setTimeOfDay(time.id); setGeneratedPrompt(null); }}
                  >
                    {time.name}
                  </OptionChip>
                ))}
              </div>
            </div>

            {/* Scene Setting */}
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">장소 (선택)</label>
              <div className="flex flex-wrap gap-1.5">
                <OptionChip
                  selected={!sceneSetting}
                  onClick={() => { setSceneSetting(''); setGeneratedPrompt(null); }}
                >
                  자동
                </OptionChip>
                {SCENE_SETTINGS.map((scene) => (
                  <OptionChip
                    key={scene.id}
                    selected={sceneSetting === scene.id}
                    onClick={() => { setSceneSetting(scene.id); setGeneratedPrompt(null); }}
                  >
                    {scene.name}
                  </OptionChip>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Step 4: Description Input */}
      <div className="py-4 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center">{showAdvanced ? '4' : '3'}</span>
          설명 입력
        </h3>

        <textarea
          value={userDescription}
          onChange={(e) => { setUserDescription(e.target.value); setGeneratedPrompt(null); }}
          placeholder="만들고 싶은 장면을 자유롭게 설명해주세요.&#10;&#10;예: 밤하늘 아래 횃불을 든 남자가 서있는 모습"
          className="w-full h-24 px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
        />

        <button
          onClick={handleGeneratePrompt}
          disabled={!userDescription.trim() || isGeneratingPrompt}
          className={cn(
            'w-full mt-3 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all',
            !userDescription.trim() || isGeneratingPrompt
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:from-purple-600 hover:to-indigo-600 shadow-md'
          )}
        >
          {isGeneratingPrompt ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              프롬프트 생성 중...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              AI 프롬프트 생성
            </>
          )}
        </button>
      </div>

      {/* Step 5: Generated Prompt Review */}
      {generatedPrompt && (
        <div className="p-4 border-b border-gray-100 bg-gradient-to-br from-green-50/50 to-blue-50/50">
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Check className="w-4 h-4 text-green-500" />
            생성된 프롬프트
            <button
              onClick={handleGeneratePrompt}
              className="ml-auto text-xs text-brand-500 hover:text-brand-600 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              다시 생성
            </button>
          </h3>

          {promptExplanation && (
            <div className="mb-3 p-2 bg-white/60 rounded-lg">
              <p className="text-xs text-gray-600">{promptExplanation}</p>
            </div>
          )}

          <div className="mb-3">
            <label className="text-xs text-gray-500 mb-1 block">메인 프롬프트</label>
            <textarea
              value={generatedPrompt}
              onChange={(e) => setGeneratedPrompt(e.target.value)}
              className="w-full h-24 px-3 py-2 text-xs border border-green-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
            />
          </div>

          <div className="mb-4">
            <label className="text-xs text-gray-500 mb-1 block">네거티브 프롬프트</label>
            <textarea
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              className="w-full h-14 px-3 py-2 text-xs border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className={cn(
              'w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all',
              isGenerating
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-brand-500 to-indigo-500 text-white hover:from-brand-600 hover:to-indigo-600 shadow-lg'
            )}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                생성 중...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                {mediaType === 'image' ? '이미지 생성' : '영상 생성'}
              </>
            )}
          </button>
        </div>
      )}

      {/* Generation Progress */}
      {isGenerating && progressInfo && (
        <div className="py-4 border-b border-gray-100">
          <GenerationProgress
            progress={progressInfo}
            type={mediaType === 'image' ? 'text-to-image' : 'text-to-video'}
            isGenerating={isGenerating}
          />
        </div>
      )}

      {/* Error */}
      {generationError && (
        <div className="p-4">
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{generationError}</p>
          </div>
        </div>
      )}

      {/* Result */}
      {generationResult && (
        <div className="p-4">
          <h3 className="text-sm font-semibold text-green-700 mb-3 flex items-center gap-2">
            <Check className="w-4 h-4" />
            생성 완료!
          </h3>

          <div className="rounded-lg overflow-hidden bg-black mb-3">
            {generationResult.type === 'image' ? (
              <img src={generationResult.url} alt="Generated" className="w-full h-auto" />
            ) : (
              <video src={generationResult.url} controls autoPlay loop muted className="w-full h-auto" />
            )}
          </div>

          <div className="flex flex-col gap-2">
            {/* 적용 버튼 - 가장 눈에 띄게 */}
            {onComplete && (
              <button
                onClick={() => {
                  onComplete({ url: generationResult.url, type: generationResult.type });
                }}
                className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm font-semibold hover:from-green-600 hover:to-emerald-600 shadow-lg"
              >
                ✅ 이 {generationResult.type === 'image' ? '이미지' : '영상'} 적용하기
              </button>
            )}

            <div className="flex gap-2">
              <a
                href={generationResult.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
              >
                새 탭
              </a>
              <a
                href={generationResult.url}
                download
                className="flex-1 text-center px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-200"
              >
                다운로드
              </a>
              <button
                onClick={handleReset}
                className="flex-1 px-3 py-2 bg-brand-500 rounded-lg text-sm text-white hover:bg-brand-600"
              >
                새로 만들기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Engine Info */}
      <div className="p-4 bg-gray-50">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>AI 엔진: Kling AI</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            연결됨
          </span>
        </div>
      </div>
    </div>
  );
}

export default PromptBuilder;
