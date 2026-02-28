import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@vibe/ui/components/KeyboardDialog';
import { Button } from '@vibe/ui/components/Button';
import { Textarea } from '@vibe/ui/components/Textarea';
import { create, useModal } from '@ebay/nice-modal-react';
import { defineModal } from '@/shared/lib/modals';
import { attemptsApi } from '@/shared/lib/api';
import { Sparkles } from 'lucide-react';

export interface MergeMessageDialogProps {
  attemptId: string;
  repoId: string;
}

export type MergeMessageDialogResult = {
  action: 'confirmed' | 'canceled';
  message?: string;
};

const MergeMessageDialogImpl = create<MergeMessageDialogProps>(
  ({ attemptId, repoId }) => {
    const modal = useModal();
    const { t } = useTranslation(['tasks', 'common']);
    const [message, setMessage] = useState('');
    const [generating, setGenerating] = useState(false);
    const [generateError, setGenerateError] = useState<string | null>(null);

    const handleGenerate = async () => {
      setGenerating(true);
      setGenerateError(null);
      try {
        const result = await attemptsApi.generateMergeMessage(attemptId, {
          repo_id: repoId,
        });
        setMessage(result.message);
      } catch (err) {
        const msg =
          err && typeof err === 'object' && 'message' in err
            ? String((err as { message: string }).message)
            : t('git.mergeMessage.generateError');
        setGenerateError(msg);
      } finally {
        setGenerating(false);
      }
    };

    const handleConfirm = () => {
      modal.resolve({
        action: 'confirmed',
        message: message.trim() || undefined,
      } as MergeMessageDialogResult);
      modal.hide();
    };

    const handleCancel = () => {
      modal.resolve({ action: 'canceled' } as MergeMessageDialogResult);
      modal.hide();
    };

    const handleOpenChange = (open: boolean) => {
      if (!open) {
        handleCancel();
      }
    };

    return (
      <Dialog open={modal.visible} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('git.mergeMessage.title')}</DialogTitle>
            <DialogDescription>
              {t('git.mergeMessage.description')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">
                {t('git.mergeMessage.label')}
              </label>
              <Button
                variant="outline"
                size="xs"
                onClick={handleGenerate}
                disabled={generating}
                className="gap-1"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {generating
                  ? t('git.mergeMessage.generating')
                  : t('git.mergeMessage.generate')}
              </Button>
            </div>

            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t('git.mergeMessage.placeholder')}
              className="font-mono text-sm min-h-[100px] resize-y"
              autoFocus
            />

            {generateError && (
              <p className="text-xs text-destructive">{generateError}</p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCancel}>
              {t('common:buttons.cancel')}
            </Button>
            <Button onClick={handleConfirm}>
              {t('git.states.merge')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }
);

export const MergeMessageDialog = defineModal<
  MergeMessageDialogProps,
  MergeMessageDialogResult
>(MergeMessageDialogImpl);
