import { fireEvent, render, screen } from '@testing-library/react';
import RepairTicketFormDialog from './pages/RepairTicketFormDialog';
import { getNextRepairTicketId } from './api/repairClient';

jest.mock('./api/repairClient', () => ({
  getNextRepairTicketId: jest.fn(),
}));

const props = {
  equipmentOptions: [],
  loadingEquipment: false,
  borrowRequests: [],
  loadingBorrowRequests: false,
  activeRepairEquipmentIds: new Set(),
  submitting: false,
  onClose: jest.fn(),
  onSubmit: jest.fn(),
};

beforeEach(() => {
  jest.clearAllMocks();
});

it('shows the next generated repair code in a read-only field', async () => {
  getNextRepairTicketId.mockResolvedValue({ next_id: 12 });
  render(<RepairTicketFormDialog {...props} />);
  const input = await screen.findByDisplayValue('RP-000012');
  expect(input).toHaveAttribute('readonly');
  expect(getNextRepairTicketId).toHaveBeenCalledTimes(1);
  expect(props.onSubmit).not.toHaveBeenCalled();
});

it('shows an error and lets the user reload the preview', async () => {
  getNextRepairTicketId
    .mockRejectedValueOnce(new Error('network error'))
    .mockResolvedValueOnce({ next_id: 13 });
  render(<RepairTicketFormDialog {...props} />);
  await screen.findByText('ไม่สามารถโหลดรหัสแจ้งซ่อมได้');
  fireEvent.click(screen.getByRole('button', { name: 'โหลดใหม่' }));
  await screen.findByDisplayValue('RP-000013');
  expect(getNextRepairTicketId).toHaveBeenCalledTimes(2);
});
