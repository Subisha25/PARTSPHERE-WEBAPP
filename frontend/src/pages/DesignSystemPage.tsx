import { useState } from 'react';
import { CheckCircle2, Layers, Plus, Trash2 } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  ConfirmDialog,
  FileUpload,
  Input,
  Modal,
  Select,
  StatusBadge,
  Textarea,
  useToast,
} from '../components/ui';

const SWATCHES = [
  { name: 'Midnight Petrol', hex: '#102A35', role: 'Primary Brand / Sidebar' },
  { name: 'Emerald', hex: '#147D72', role: 'Secondary / Active Actions' },
  { name: 'Mint', hex: '#35B7A1', role: 'Accent / Focus & Highlights' },
  { name: 'Champagne', hex: '#D9B77E', role: 'Highlight / Caution & Tags' },
  { name: 'Ivory', hex: '#F4F7F5', role: 'Application Canvas' },
  { name: 'Card White', hex: '#FFFFFF', role: 'Elevated Surface' },
  { name: 'Ink Text', hex: '#243447', role: 'Body Typography' },
  { name: 'Border Sage', hex: '#E2EAE6', role: 'Thin Structural Borders' },
];

export function DesignSystemPage() {
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sampleFile, setSampleFile] = useState<File | null>(null);

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-xl font-bold text-[#102A35]">Design System</h1>
          <p className="text-xs text-[#5A6B7C] mt-0.5">
            PARTSPHERE reusable component library and approved enterprise visual tokens.
          </p>
        </div>

        <Card>
          <CardHeader title="Color Tokens" description="Exact brand palette enforced across UI components." />
          <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {SWATCHES.map((swatch) => (
              <div
                key={swatch.hex}
                className="rounded-lg border border-[#E2EAE6] overflow-hidden bg-white"
              >
                <div className="h-14 border-b border-[#E2EAE6]" style={{ backgroundColor: swatch.hex }} />
                <div className="p-2.5">
                  <p className="text-xs font-semibold text-[#102A35]">{swatch.name}</p>
                  <p className="text-[11px] font-mono text-[#5A6B7C]">{swatch.hex}</p>
                  <p className="text-[10px] text-[#8292A1] mt-0.5">{swatch.role}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader title="Buttons & Feedback" description="Standard enterprise controls and interactive dialogs." />
            <CardContent className="space-y-5">
              <div className="flex flex-wrap gap-2.5">
                <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />}>Primary</Button>
                <Button variant="secondary" leftIcon={<CheckCircle2 className="h-4 w-4" />}>Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="champagne">Champagne</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />}>Danger</Button>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#E2EAE6]">
                <Button variant="outline" size="sm" onClick={() => setModalOpen(true)}>
                  Open Modal
                </Button>
                <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
                  Open Confirm Dialog
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    showToast('success', 'Toast Triggered', 'Design system notification preview.')
                  }
                >
                  Trigger Toast
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Workflow Status Badges" description="Consistent semantic badges across all modules." />
            <CardContent className="flex flex-wrap gap-2">
              {[
                'VERIFIED',
                'PENDING',
                'UNDER_REVIEW',
                'MORE_INFO_REQUIRED',
                'QUOTED',
                'CONFIRMED',
                'PAYMENT_VERIFICATION',
                'PACKING',
                'DISPATCHED',
                'DELIVERED',
                'DISPUTED',
                'REJECTED',
                'SUPER_ADMIN',
                'TECHNICIAN',
                'VENDOR',
              ].map((status) => (
                <StatusBadge key={status} status={status} />
              ))}
              <Badge variant="mint" dot>Dual Stock Separated</Badge>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader title="Form Controls" description="Inputs, selects, textareas, and validation hints." />
            <CardContent className="space-y-3.5">
              <Input label="Part Number" placeholder="e.g. BRK-HYU-4520" hint="Monospace-ready SKU input." />
              <Select
                label="Part Condition"
                placeholder="Select condition"
                options={[
                  { value: 'OEM_NEW', label: 'OEM New' },
                  { value: 'AFTERMARKET_NEW', label: 'Aftermarket New' },
                  { value: 'REFURBISHED', label: 'Refurbished' },
                ]}
              />
              <Textarea label="Inspection Notes" placeholder="Record physical inspection observations..." />
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Upload & Alerts" description="Reusable secure document dropzone and contextual alerts." />
            <CardContent className="space-y-4">
              <FileUpload
                label="Reference Document"
                value={sampleFile}
                onChange={setSampleFile}
                hint="JPG, PNG, WEBP or PDF • Max 5 MB"
              />
              <Alert variant="info" title="Private Storage Policy">
                Identity documents and workshop photos are stored privately and served only through authorized endpoints.
              </Alert>
              <Alert variant="warning" title="Manual Payment Rule">
                Screenshots never auto-confirm offline payments.
              </Alert>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Reusable Modal Component"
        description="Keyboard-accessible (Esc), backdrop click-safe, responsive."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Close</Button>
            <Button variant="secondary" onClick={() => setModalOpen(false)} leftIcon={<Layers className="h-4 w-4" />}>
              Acknowledge
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#243447] leading-relaxed">
          All Phase 2–7 inspection drawers, quotation builders, vendor verification forms, and live camera capture dialogs reuse this shell.
        </p>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          showToast('info', 'Action Confirmed', 'Preview confirmation dialog closed.');
        }}
        title="Confirm destructive action?"
        description="This preview confirms how irreversible inventory, rejection, or cancellation actions are guarded."
        confirmLabel="Confirm Preview"
      />
    </AppLayout>
  );
}
