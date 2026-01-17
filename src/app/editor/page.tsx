'use client';

import { useEffect } from 'react';
import { EditorLayout } from '@/components/editor/EditorLayout';
import { useEditorStore, defaultTheme } from '@/store/editor-store';

export default function EditorPage() {
  const setProject = useEditorStore((state) => state.setProject);

  // Initialize with a new project
  useEffect(() => {
    setProject(
      'new-project', // temporary ID
      '새 상세페이지',
      [], // empty sections
      defaultTheme
    );
  }, [setProject]);

  return <EditorLayout />;
}
