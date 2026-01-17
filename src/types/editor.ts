// ============================================
// VividPage AI - Editor Type Definitions
// ============================================

export type SectionType =
  | 'hero'
  | 'features'
  | 'gallery'
  | 'reviews'
  | 'faq'
  | 'comparison'
  | 'cta'
  | 'custom';

export type ComponentType =
  | 'heading'
  | 'text'
  | 'image'
  | 'video'
  | 'button'
  | 'icon'
  | 'divider'
  | 'spacer'
  | 'card'
  | 'grid';

export type AssetStatus = 'pending' | 'processing' | 'completed' | 'failed';

// ============================================
// Theme Configuration
// ============================================

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
}

export interface TypographyConfig {
  headingFont: string;
  bodyFont: string;
  baseSize: number; // in pixels
  scale: number; // type scale ratio (e.g., 1.25)
  lineHeight: number;
  headingWeight: 400 | 500 | 600 | 700 | 800;
  bodyWeight: 400 | 500 | 600;
}

export interface SpacingConfig {
  sectionPadding: number;
  componentGap: number;
  containerMaxWidth: number;
}

export interface ThemeConfig {
  id: string;
  name: string;
  colors: ColorPalette;
  typography: TypographyConfig;
  spacing: SpacingConfig;
  borderRadius: number;
}

// ============================================
// Components & Sections
// ============================================

export interface ComponentStyle {
  width?: string;
  height?: string;
  minWidth?: string;
  minHeight?: string;
  maxWidth?: string;
  maxHeight?: string;
  padding?: string;
  margin?: string;
  marginTop?: string;
  marginBottom?: string;
  marginLeft?: string;
  marginRight?: string;
  backgroundColor?: string;
  backgroundImage?: string;
  color?: string;
  fontSize?: string;
  fontWeight?: string;
  fontStyle?: string;
  textAlign?: 'left' | 'center' | 'right';
  lineHeight?: string;
  letterSpacing?: string;
  borderRadius?: string;
  border?: string;
  borderLeft?: string;
  borderRight?: string;
  borderTop?: string;
  borderBottom?: string;
  boxShadow?: string;
  opacity?: number;
  // Allow additional CSS properties
  [key: string]: string | number | undefined;
}

export interface BaseComponent {
  id: string;
  type: ComponentType;
  style: ComponentStyle;
  className?: string;
}

export interface HeadingComponent extends BaseComponent {
  type: 'heading';
  content: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
}

export interface TextComponent extends BaseComponent {
  type: 'text';
  content: string;
}

export interface ImageComponent extends BaseComponent {
  type: 'image';
  src: string;
  alt: string;
  assetId?: string;
}

export interface VideoComponent extends BaseComponent {
  type: 'video';
  src: string;
  poster?: string;
  autoplay: boolean;
  loop: boolean;
  muted: boolean;
  assetId?: string;
}

export interface ButtonComponent extends BaseComponent {
  type: 'button';
  content: string;
  variant: 'primary' | 'secondary' | 'outline' | 'ghost';
  size: 'sm' | 'md' | 'lg';
  href?: string;
}

export interface DividerComponent extends BaseComponent {
  type: 'divider';
  variant: 'solid' | 'dashed' | 'dotted';
}

export interface SpacerComponent extends BaseComponent {
  type: 'spacer';
  size: number; // in pixels
}

export type EditorComponent =
  | HeadingComponent
  | TextComponent
  | ImageComponent
  | VideoComponent
  | ButtonComponent
  | DividerComponent
  | SpacerComponent;

export interface SectionStyle {
  backgroundColor?: string;
  backgroundImage?: string;
  padding?: string;
  minHeight?: string;
}

export interface Section {
  id: string;
  type: SectionType;
  name: string;
  components: EditorComponent[];
  style: SectionStyle;
  order: number;
  isLocked: boolean;
}

// ============================================
// AI Generation
// ============================================

export interface KlingGenerationParams {
  prompt: string;
  negativePrompt?: string;
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:3' | '3:4';
  duration?: 5 | 10; // seconds (for video)
  mode?: 'standard' | 'pro';
  cfgScale?: number; // creativity vs prompt adherence (0-1)
}

export interface GeneratedAsset {
  id: string;
  projectId: string;
  type: 'image' | 'video';
  originalPrompt: string;
  enhancedPrompt: string;
  url: string | null;
  thumbnailUrl: string | null;
  status: AssetStatus;
  klingTaskId: string | null;
  metadata: {
    width?: number;
    height?: number;
    duration?: number;
    fileSize?: number;
  };
  createdAt: Date;
  completedAt?: Date;
}

export interface GenerationTask {
  taskId: string;
  type: 'text-to-image' | 'text-to-video' | 'image-to-video';
  status: AssetStatus;
  progress: number;
  result?: {
    url: string;
    thumbnailUrl?: string;
  };
  error?: string;
  createdAt: Date;
}

// ============================================
// Project
// ============================================

export interface Project {
  id: string;
  userId: string;
  name: string;
  description?: string;
  thumbnailUrl?: string;
  status: 'draft' | 'published' | 'archived';
  sections: Section[];
  theme: ThemeConfig;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// Editor State
// ============================================

export interface HistoryEntry {
  sections: Section[];
  theme: ThemeConfig;
  timestamp: number;
}

export type LeftPanelTab = 'components' | 'layers' | 'assets';
export type RightPanelTab = 'style' | 'settings' | 'ai';

export interface EditorUIState {
  leftPanelTab: LeftPanelTab;
  rightPanelTab: RightPanelTab;
  leftPanelWidth: number;
  rightPanelWidth: number;
  isLeftPanelCollapsed: boolean;
  isRightPanelCollapsed: boolean;
  zoom: number;
  showGrid: boolean;
  previewMode: boolean;
}
