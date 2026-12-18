// Mock Authentication (Lab 05 - Câu D.3)
const MOCK_USERS = {
  Admin: {
    id: 1,
    username: 'admin',
    fullName: 'Quản trị viên (Lê Duy Kha)',
    role: 'Admin',
  },
  Staff: {
    id: 2,
    username: 'thungan',
    fullName: 'Thu ngân Mộc Tea',
    role: 'Staff',
  },
  Client: {
    id: 3,
    username: 'khachhang',
    fullName: 'Khách hàng thành viên',
    role: 'Client',
  },
};

const STORAGE_KEY = 'moctea_mock_role';

export const getCurrentUser = () => {
  const savedRole = localStorage.getItem(STORAGE_KEY) || 'Admin';
  return MOCK_USERS[savedRole] || MOCK_USERS.Admin;
};

export const switchMockRole = (role) => {
  if (MOCK_USERS[role]) {
    localStorage.setItem(STORAGE_KEY, role);
  }
  return getCurrentUser();
};

export const getAvailableRoles = () => Object.keys(MOCK_USERS);
