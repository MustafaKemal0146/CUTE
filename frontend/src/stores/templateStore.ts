// C.U.T.E Template Store - Mustafa Kemal Çıngıl
import { create } from 'zustand';
import type { CouncilTemplate } from '../types';

interface TemplateState {
  templates: CouncilTemplate[];
  selectedTemplate: CouncilTemplate | null;
  isLoading: boolean;
  error: string | null;
  
  setTemplates: (templates: CouncilTemplate[]) => void;
  setSelectedTemplate: (template: CouncilTemplate | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addTemplate: (template: CouncilTemplate) => void;
  updateTemplate: (template: CouncilTemplate) => void;
  removeTemplate: (templateId: string) => void;
}

export const useTemplateStore = create<TemplateState>((set, get) => ({
  templates: [],
  selectedTemplate: null,
  isLoading: false,
  error: null,

  setTemplates: (templates) => set({ templates }),
  setSelectedTemplate: (selectedTemplate) => set({ selectedTemplate }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  addTemplate: (template) => {
    set({ templates: [...get().templates, template] });
  },

  updateTemplate: (template) => {
    set({
      templates: get().templates.map((t) =>
        t.template_id === template.template_id ? template : t
      ),
      selectedTemplate:
        get().selectedTemplate?.template_id === template.template_id
          ? template
          : get().selectedTemplate,
    });
  },

  removeTemplate: (templateId) => {
    set({
      templates: get().templates.filter((t) => t.template_id !== templateId),
      selectedTemplate:
        get().selectedTemplate?.template_id === templateId
          ? null
          : get().selectedTemplate,
    });
  },
}));
