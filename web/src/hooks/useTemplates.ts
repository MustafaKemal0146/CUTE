// C.U.T.E useTemplates Hook - Mustafa Kemal Çıngıl
import { useCallback } from 'react';
import { useTemplateStore } from '../stores/templateStore';
import { templatesApi } from '../api/client';
import type { CouncilTemplate } from '../types';

export function useTemplates() {
  const {
    templates,
    selectedTemplate,
    isLoading,
    error,
    setTemplates,
    setSelectedTemplate,
    setLoading,
    setError,
    addTemplate,
    updateTemplate: updateTemplateInStore,
    removeTemplate,
  } = useTemplateStore();

  const loadTemplates = useCallback(async (params?: { limit?: number; offset?: number }) => {
    setLoading(true);
    setError(null);
    
    try {
      const { templates } = await templatesApi.list(params);
      setTemplates(templates);
      return templates;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load templates';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setTemplates, setLoading, setError]);

  const loadTemplate = useCallback(async (templateId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const template = await templatesApi.get(templateId);
      setSelectedTemplate(template);
      return template;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load template';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setSelectedTemplate, setLoading, setError]);

  const createTemplate = useCallback(async (
    data: Omit<CouncilTemplate, 'template_id' | 'version' | 'created_at' | 'updated_at'>
  ) => {
    setLoading(true);
    setError(null);
    
    try {
      const template = await templatesApi.create(data);
      addTemplate(template);
      return template;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create template';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [addTemplate, setLoading, setError]);

  const updateTemplate = useCallback(async (templateId: string, data: Partial<CouncilTemplate>) => {
    setLoading(true);
    setError(null);
    
    try {
      const template = await templatesApi.update(templateId, data);
      updateTemplateInStore(template);
      return template;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update template';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [updateTemplateInStore, setLoading, setError]);

  const deleteTemplate = useCallback(async (templateId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      await templatesApi.delete(templateId);
      removeTemplate(templateId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete template';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [removeTemplate, setLoading, setError]);

  return {
    templates,
    selectedTemplate,
    isLoading,
    error,
    loadTemplates,
    loadTemplate,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    setSelectedTemplate,
  };
}
