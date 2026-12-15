'use client';

import { useState } from 'react';
import { Plus, Trash2, Pencil, Check, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  useWorkerProfile,
  useAddSkill,
  useUpdateSkill,
  useDeleteSkill,
  toErrorMessage,
} from '@/lib/auth';
import { PROFICIENCY_LEVELS } from '@/lib/types';
import type { WorkerSkill } from '@/lib/types';
import { cn } from '@/lib/utils';

const LEVEL_TONE: Record<string, 'neutral' | 'emerald' | 'navy' | 'amber'> = {
  beginner: 'neutral',
  intermediate: 'amber',
  advanced: 'emerald',
  expert: 'navy',
};

export default function SkillsPage() {
  const { data: profileData } = useWorkerProfile();
  const addSkill = useAddSkill();
  const updateSkill = useUpdateSkill();
  const deleteSkill = useDeleteSkill();

  const [newSkill, setNewSkill] = useState('');
  const [newLevel, setNewLevel] = useState('intermediate');
  const [addError, setAddError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLevel, setEditLevel] = useState('intermediate');

  const skills: WorkerSkill[] = profileData?.workerSkills ?? [];

  const handleAdd = async () => {
    setAddError(null);
    const name = newSkill.trim();
    if (!name) { setAddError('Enter a skill name.'); return; }
    if (name.length > 60) { setAddError('Skill name must be 60 characters or less.'); return; }
    if (skills.some((s) => s.skillName.toLowerCase() === name.toLowerCase())) {
      setAddError('You already added this skill.'); return;
    }
    try {
      await addSkill.mutateAsync({ skillName: name, proficiencyLevel: newLevel });
      setNewSkill('');
      setNewLevel('intermediate');
    } catch (error) {
      setAddError(toErrorMessage(error, 'Could not add skill.'));
    }
  };

  const handleUpdateLevel = async (id: string) => {
    await updateSkill.mutateAsync({ id, proficiencyLevel: editLevel });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight text-navy">My Skills</h1>

      <Card>
        <CardHeader><CardTitle>Add a skill</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="e.g. Electrical Wiring, Plumbing, Welding…"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleAdd(); } }}
              className="flex-1"
              aria-label="New skill name"
            />
            <Select
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value)}
              className="sm:w-44"
              aria-label="Proficiency level"
            >
              {PROFICIENCY_LEVELS.map((level) => (
                <option key={level.value} value={level.value}>{level.label}</option>
              ))}
            </Select>
            <Button onClick={() => void handleAdd()} loading={addSkill.isPending} className="sm:w-auto">
              <Plus className="h-4 w-4" aria-hidden />
              Add
            </Button>
          </div>
          {addError && <p className="text-sm text-red-600" role="alert">{addError}</p>}
        </CardContent>
      </Card>

      {skills.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
          <p className="text-sm font-medium text-navy">No skills added yet</p>
          <p className="mt-1 text-sm text-ink-muted">Add your first skill above to build your profile.</p>
        </div>
      ) : (
        <Card>
          <CardContent className="divide-y divide-line p-0">
            {skills.map((skill) => (
              <div key={skill.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy">{skill.skillName}</p>
                  {editingId === skill.id ? (
                    <div className="mt-2 flex items-center gap-2">
                      <Select
                        value={editLevel}
                        onChange={(e) => setEditLevel(e.target.value)}
                        className="h-8 py-0 text-xs"
                        aria-label="Edit proficiency level"
                      >
                        {PROFICIENCY_LEVELS.map((l) => (
                          <option key={l.value} value={l.value}>{l.label}</option>
                        ))}
                      </Select>
                      <button
                        type="button"
                        onClick={() => void handleUpdateLevel(skill.id)}
                        className="text-emerald-brand-dark hover:text-emerald-brand"
                        aria-label="Save"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-ink-muted hover:text-navy"
                        aria-label="Cancel"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <Badge tone={LEVEL_TONE[skill.proficiencyLevel] ?? 'neutral'} className="mt-1">
                      {skill.proficiencyLevel}
                    </Badge>
                  )}
                </div>
                {editingId !== skill.id && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => { setEditingId(skill.id); setEditLevel(skill.proficiencyLevel); }}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-navy-faint hover:text-navy"
                      aria-label={`Edit ${skill.skillName}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteSkill.mutateAsync(skill.id)}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remove ${skill.skillName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
