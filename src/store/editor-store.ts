// ============================================
// VividPage AI - Editor Zustand Store
// ============================================

import { create } from 'zustand';
import { devtools, persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { v4 as uuidv4 } from 'uuid';
import type {
  Section,
  EditorComponent,
  ThemeConfig,
  HistoryEntry,
  LeftPanelTab,
  RightPanelTab,
  EditorUIState,
  GeneratedAsset,
  GenerationTask,
} from '@/types/editor';

// ============================================
// Default Theme
// ============================================

export const defaultTheme: ThemeConfig = {
  id: 'default',
  name: 'Default Theme',
  colors: {
    primary: '#0ea5e9',
    secondary: '#6366f1',
    accent: '#f59e0b',
    background: '#ffffff',
    surface: '#f8fafc',
    text: '#1e293b',
    textMuted: '#64748b',
    border: '#e2e8f0',
  },
  typography: {
    headingFont: 'Pretendard',
    bodyFont: 'Pretendard',
    baseSize: 16,
    scale: 1.25,
    lineHeight: 1.6,
    headingWeight: 700,
    bodyWeight: 400,
  },
  spacing: {
    sectionPadding: 64,
    componentGap: 24,
    containerMaxWidth: 1200,
  },
  borderRadius: 8,
};

// ============================================
// Store Interface
// ============================================

interface EditorState {
  // Project Info
  projectId: string | null;
  projectName: string;
  isSaving: boolean;
  lastSavedAt: Date | null;

  // Canvas State
  sections: Section[];
  selectedSectionId: string | null;
  selectedComponentIds: string[];
  lastSelectedComponentId: string | null; // Anchor for Shift+click range selection

  // Theme
  theme: ThemeConfig;

  // History for Undo/Redo
  history: HistoryEntry[];
  historyIndex: number;
  maxHistoryLength: number;

  // UI State
  ui: EditorUIState;

  // Generated Assets
  assets: GeneratedAsset[];
  activeTasks: GenerationTask[];

  // Actions - Project
  setProject: (id: string, name: string, sections: Section[], theme: ThemeConfig) => void;
  setProjectName: (name: string) => void;
  setSaving: (isSaving: boolean) => void;

  // Actions - Sections
  addSection: (section: Omit<Section, 'id' | 'order'>) => void;
  updateSection: (id: string, updates: Partial<Section>) => void;
  removeSection: (id: string) => void;
  reorderSections: (sourceIndex: number, destIndex: number) => void;
  duplicateSection: (id: string) => void;

  // Actions - Components
  addComponent: (sectionId: string, component: Omit<EditorComponent, 'id'>) => void;
  updateComponent: (sectionId: string, componentId: string, updates: Partial<EditorComponent>) => void;
  removeComponent: (sectionId: string, componentId: string) => void;
  reorderComponents: (sectionId: string, sourceIndex: number, destIndex: number) => void;

  // Actions - Selection
  selectSection: (id: string | null) => void;
  selectComponent: (sectionId: string | null, componentId: string | null, addToSelection?: boolean) => void;
  toggleComponentSelection: (sectionId: string, componentId: string) => void;
  selectComponentRange: (sectionId: string, componentId: string) => void;
  clearSelection: () => void;

  // Actions - Theme
  setTheme: (theme: ThemeConfig) => void;
  updateThemeColors: (colors: Partial<ThemeConfig['colors']>) => void;
  updateThemeTypography: (typography: Partial<ThemeConfig['typography']>) => void;

  // Actions - History
  saveToHistory: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // Actions - UI
  setLeftPanelTab: (tab: LeftPanelTab) => void;
  setRightPanelTab: (tab: RightPanelTab) => void;
  toggleLeftPanel: () => void;
  toggleRightPanel: () => void;
  setZoom: (zoom: number) => void;
  togglePreviewMode: () => void;
  toggleGrid: () => void;

  // Actions - Assets & Generation
  addAsset: (asset: GeneratedAsset) => void;
  updateAsset: (id: string, updates: Partial<GeneratedAsset>) => void;
  addTask: (task: GenerationTask) => void;
  updateTask: (taskId: string, updates: Partial<GenerationTask>) => void;
  removeTask: (taskId: string) => void;

  // Actions - Reset
  resetEditor: () => void;
}

// ============================================
// Store Implementation
// ============================================

const initialUIState: EditorUIState = {
  leftPanelTab: 'components',
  rightPanelTab: 'style',
  leftPanelWidth: 280,
  rightPanelWidth: 320,
  isLeftPanelCollapsed: false,
  isRightPanelCollapsed: false,
  zoom: 100,
  showGrid: true,
  previewMode: false,
};

export const useEditorStore = create<EditorState>()(
  devtools(
    persist(
      subscribeWithSelector(
        immer((set, get) => ({
          // Initial State
          projectId: null,
          projectName: 'Untitled Project',
          isSaving: false,
          lastSavedAt: null,
          sections: [],
          selectedSectionId: null,
          selectedComponentIds: [],
          lastSelectedComponentId: null,
          theme: defaultTheme,
          history: [],
          historyIndex: -1,
          maxHistoryLength: 50,
          ui: initialUIState,
          assets: [],
          activeTasks: [],

        // Project Actions
        setProject: (id, name, sections, theme) => {
          set((state) => {
            state.projectId = id;
            state.projectName = name;
            state.sections = sections;
            state.theme = theme;
            state.history = [];
            state.historyIndex = -1;
          });
        },

        setProjectName: (name) => {
          set((state) => {
            state.projectName = name;
          });
        },

        setSaving: (isSaving) => {
          set((state) => {
            state.isSaving = isSaving;
            if (!isSaving) {
              state.lastSavedAt = new Date();
            }
          });
        },

        // Section Actions
        addSection: (sectionData) => {
          const { saveToHistory } = get();
          saveToHistory();

          set((state) => {
            const newSection: Section = {
              ...sectionData,
              id: uuidv4(),
              order: state.sections.length,
            };
            state.sections.push(newSection);
          });
        },

        updateSection: (id, updates) => {
          const { saveToHistory } = get();
          saveToHistory();

          set((state) => {
            const index = state.sections.findIndex((s) => s.id === id);
            if (index !== -1) {
              state.sections[index] = { ...state.sections[index], ...updates };
            }
          });
        },

        removeSection: (id) => {
          const { saveToHistory } = get();
          saveToHistory();

          set((state) => {
            state.sections = state.sections.filter((s) => s.id !== id);
            // Reorder remaining sections
            state.sections.forEach((s, i) => {
              s.order = i;
            });
            if (state.selectedSectionId === id) {
              state.selectedSectionId = null;
              state.selectedComponentIds = [];
            }
          });
        },

        reorderSections: (sourceIndex, destIndex) => {
          const { saveToHistory } = get();
          saveToHistory();

          set((state) => {
            const [removed] = state.sections.splice(sourceIndex, 1);
            state.sections.splice(destIndex, 0, removed);
            state.sections.forEach((s, i) => {
              s.order = i;
            });
          });
        },

        duplicateSection: (id) => {
          const { saveToHistory } = get();
          saveToHistory();

          set((state) => {
            const original = state.sections.find((s) => s.id === id);
            if (original) {
              const duplicated: Section = {
                ...JSON.parse(JSON.stringify(original)),
                id: uuidv4(),
                name: `${original.name} (Copy)`,
                order: state.sections.length,
                components: original.components.map((c) => ({
                  ...c,
                  id: uuidv4(),
                })),
              };
              state.sections.push(duplicated);
            }
          });
        },

        // Component Actions
        addComponent: (sectionId, componentData) => {
          const { saveToHistory } = get();
          saveToHistory();

          set((state) => {
            const section = state.sections.find((s) => s.id === sectionId);
            if (section) {
              const newComponent = {
                ...componentData,
                id: uuidv4(),
              } as EditorComponent;
              section.components.push(newComponent);
            }
          });
        },

        updateComponent: (sectionId, componentId, updates) => {
          set((state) => {
            const section = state.sections.find((s) => s.id === sectionId);
            if (section) {
              const compIndex = section.components.findIndex((c) => c.id === componentId);
              if (compIndex !== -1) {
                section.components[compIndex] = {
                  ...section.components[compIndex],
                  ...updates,
                } as EditorComponent;
              }
            }
          });
        },

        removeComponent: (sectionId, componentId) => {
          const { saveToHistory } = get();
          saveToHistory();

          set((state) => {
            const section = state.sections.find((s) => s.id === sectionId);
            if (section) {
              section.components = section.components.filter((c) => c.id !== componentId);
            }
            // Remove from selection if deleted
            const idx = state.selectedComponentIds.indexOf(componentId);
            if (idx !== -1) {
              state.selectedComponentIds.splice(idx, 1);
            }
          });
        },

        reorderComponents: (sectionId, sourceIndex, destIndex) => {
          const { saveToHistory } = get();
          saveToHistory();

          set((state) => {
            const section = state.sections.find((s) => s.id === sectionId);
            if (section) {
              const [removed] = section.components.splice(sourceIndex, 1);
              section.components.splice(destIndex, 0, removed);
            }
          });
        },

        // Selection Actions
        selectSection: (id) => {
          set((state) => {
            state.selectedSectionId = id;
            state.selectedComponentIds = [];
          });
        },

        selectComponent: (sectionId, componentId, addToSelection = false) => {
          set((state) => {
            state.selectedSectionId = sectionId;
            if (componentId === null) {
              state.selectedComponentIds = [];
              state.lastSelectedComponentId = null;
            } else if (addToSelection) {
              // Add to existing selection if not already selected
              if (!state.selectedComponentIds.includes(componentId)) {
                state.selectedComponentIds.push(componentId);
              }
              // Update last selected for next range selection
              state.lastSelectedComponentId = componentId;
            } else {
              // Replace selection
              state.selectedComponentIds = [componentId];
              state.lastSelectedComponentId = componentId;
            }
          });
        },

        toggleComponentSelection: (sectionId, componentId) => {
          set((state) => {
            state.selectedSectionId = sectionId;
            const index = state.selectedComponentIds.indexOf(componentId);
            if (index === -1) {
              // Add to selection
              state.selectedComponentIds.push(componentId);
              state.lastSelectedComponentId = componentId;
            } else {
              // Remove from selection
              state.selectedComponentIds.splice(index, 1);
            }
          });
        },

        selectComponentRange: (sectionId, componentId) => {
          set((state) => {
            const section = state.sections.find((s) => s.id === sectionId);
            if (!section) return;

            // If no previous selection or different section, just select this component
            if (!state.lastSelectedComponentId || state.selectedSectionId !== sectionId) {
              state.selectedSectionId = sectionId;
              state.selectedComponentIds = [componentId];
              state.lastSelectedComponentId = componentId;
              return;
            }

            // Find indices of anchor and target components
            const anchorIndex = section.components.findIndex((c) => c.id === state.lastSelectedComponentId);
            const targetIndex = section.components.findIndex((c) => c.id === componentId);

            if (anchorIndex === -1 || targetIndex === -1) {
              // Fallback to single selection if indices not found
              state.selectedComponentIds = [componentId];
              state.lastSelectedComponentId = componentId;
              return;
            }

            // Select all components in the range
            const startIndex = Math.min(anchorIndex, targetIndex);
            const endIndex = Math.max(anchorIndex, targetIndex);
            const rangeIds = section.components.slice(startIndex, endIndex + 1).map((c) => c.id);

            state.selectedSectionId = sectionId;
            state.selectedComponentIds = rangeIds;
            // Keep the anchor the same for subsequent range selections
          });
        },

        clearSelection: () => {
          set((state) => {
            state.selectedSectionId = null;
            state.selectedComponentIds = [];
            state.lastSelectedComponentId = null;
          });
        },

        // Theme Actions
        setTheme: (theme) => {
          const { saveToHistory } = get();
          saveToHistory();

          set((state) => {
            state.theme = theme;
          });
        },

        updateThemeColors: (colors) => {
          set((state) => {
            state.theme.colors = { ...state.theme.colors, ...colors };
          });
        },

        updateThemeTypography: (typography) => {
          set((state) => {
            state.theme.typography = { ...state.theme.typography, ...typography };
          });
        },

        // History Actions
        saveToHistory: () => {
          set((state) => {
            const entry: HistoryEntry = {
              sections: JSON.parse(JSON.stringify(state.sections)),
              theme: JSON.parse(JSON.stringify(state.theme)),
              timestamp: Date.now(),
            };

            // Remove any redo history
            const newHistory = state.history.slice(0, state.historyIndex + 1);
            newHistory.push(entry);

            // Limit history length
            if (newHistory.length > state.maxHistoryLength) {
              newHistory.shift();
            }

            state.history = newHistory;
            state.historyIndex = newHistory.length - 1;
          });
        },

        undo: () => {
          const { historyIndex, history } = get();
          if (historyIndex > 0) {
            set((state) => {
              state.historyIndex -= 1;
              const entry = history[state.historyIndex];
              state.sections = JSON.parse(JSON.stringify(entry.sections));
              state.theme = JSON.parse(JSON.stringify(entry.theme));
            });
          }
        },

        redo: () => {
          const { historyIndex, history } = get();
          if (historyIndex < history.length - 1) {
            set((state) => {
              state.historyIndex += 1;
              const entry = history[state.historyIndex];
              state.sections = JSON.parse(JSON.stringify(entry.sections));
              state.theme = JSON.parse(JSON.stringify(entry.theme));
            });
          }
        },

        canUndo: () => {
          const { historyIndex } = get();
          return historyIndex > 0;
        },

        canRedo: () => {
          const { historyIndex, history } = get();
          return historyIndex < history.length - 1;
        },

        // UI Actions
        setLeftPanelTab: (tab) => {
          set((state) => {
            state.ui.leftPanelTab = tab;
          });
        },

        setRightPanelTab: (tab) => {
          set((state) => {
            state.ui.rightPanelTab = tab;
          });
        },

        toggleLeftPanel: () => {
          set((state) => {
            state.ui.isLeftPanelCollapsed = !state.ui.isLeftPanelCollapsed;
          });
        },

        toggleRightPanel: () => {
          set((state) => {
            state.ui.isRightPanelCollapsed = !state.ui.isRightPanelCollapsed;
          });
        },

        setZoom: (zoom) => {
          set((state) => {
            state.ui.zoom = Math.min(Math.max(zoom, 25), 200);
          });
        },

        togglePreviewMode: () => {
          set((state) => {
            state.ui.previewMode = !state.ui.previewMode;
          });
        },

        toggleGrid: () => {
          set((state) => {
            state.ui.showGrid = !state.ui.showGrid;
          });
        },

        // Asset Actions
        addAsset: (asset) => {
          set((state) => {
            state.assets.push(asset);
          });
        },

        updateAsset: (id, updates) => {
          set((state) => {
            const index = state.assets.findIndex((a) => a.id === id);
            if (index !== -1) {
              state.assets[index] = { ...state.assets[index], ...updates };
            }
          });
        },

        addTask: (task) => {
          set((state) => {
            state.activeTasks.push(task);
          });
        },

        updateTask: (taskId, updates) => {
          set((state) => {
            const index = state.activeTasks.findIndex((t) => t.taskId === taskId);
            if (index !== -1) {
              state.activeTasks[index] = { ...state.activeTasks[index], ...updates };
            }
          });
        },

        removeTask: (taskId) => {
          set((state) => {
            state.activeTasks = state.activeTasks.filter((t) => t.taskId !== taskId);
          });
        },

        // Reset
        resetEditor: () => {
          set((state) => {
            state.projectId = null;
            state.projectName = 'Untitled Project';
            state.sections = [];
            state.selectedSectionId = null;
            state.selectedComponentIds = [];
            state.lastSelectedComponentId = null;
            state.theme = defaultTheme;
            state.history = [];
            state.historyIndex = -1;
            state.ui = initialUIState;
            state.assets = [];
            state.activeTasks = [];
          });
        },
      }))
    ),
    {
      name: 'vividpage-editor-storage',
      partialize: (state) => ({
        projectId: state.projectId,
        projectName: state.projectName,
        sections: state.sections,
        theme: state.theme,
      }),
    }
  ),
  { name: 'VividPage Editor' }
)
);

// ============================================
// Selectors (for performance optimization)
// ============================================

export const selectSelectedSection = (state: EditorState) =>
  state.sections.find((s) => s.id === state.selectedSectionId);

export const selectSelectedComponents = (state: EditorState) => {
  const section = state.sections.find((s) => s.id === state.selectedSectionId);
  if (!section) return [];
  return section.components.filter((c) => state.selectedComponentIds.includes(c.id));
};

export const selectPendingTasks = (state: EditorState) =>
  state.activeTasks.filter((t) => t.status === 'pending' || t.status === 'processing');
