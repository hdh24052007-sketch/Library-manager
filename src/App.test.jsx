import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { initialBooks, initialLoans, readers as initialReaders } from './data/libraryData';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('logs in with the default librarian account', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText('Email'), 'hdh24052007@gmail.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Huyk58@12');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

  expect(await screen.findByRole('heading', { name: /tổng quan thư viện/i })).toBeInTheDocument();
});

test('overview metrics and popular books reflect stored library data', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText('Email'), 'hdh24052007@gmail.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Huyk58@12');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

  const totalCopies = initialBooks.reduce((sum, book) => sum + book.total, 0).toLocaleString('vi-VN');
  const activeReaderCount = initialReaders.filter((reader) => reader.status === 'Hoạt động').length;
  const activeLoanCount = initialLoans.filter((loan) => loan.status !== 'Đã trả').length;
  const overdueLoanCount = initialLoans.filter((loan) => loan.status === 'Quá hạn').length;
  const metrics = screen.getByLabelText('Chỉ số thư viện');
  const popularPanel = screen.getByRole('heading', { name: 'Được yêu thích' }).closest('article');

  expect(within(metrics).getByText(totalCopies)).toBeInTheDocument();
  expect(within(screen.getByText('Độc giả hoạt động').closest('article')).getByText(String(activeReaderCount))).toBeInTheDocument();
  expect(within(screen.getByText('Phiếu chưa trả').closest('article')).getByText(String(activeLoanCount))).toBeInTheDocument();
  expect(within(screen.getByText('Chờ xử lý').closest('article')).getByText(String(overdueLoanCount))).toBeInTheDocument();
  expect(within(popularPanel).getAllByText('1', { exact: true })).toHaveLength(3);
  expect(within(popularPanel).queryByText('42')).not.toBeInTheDocument();
});

test('overview loan menu shows details, returns active loans, and deletes returned loans', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText('Email'), 'hdh24052007@gmail.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Huyk58@12');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

  const loanRow = screen.getByRole('row', { name: /Nhà giả kim.*Nguyễn Minh Anh/ });
  await userEvent.click(within(loanRow).getByRole('button', { name: 'Tùy chọn Nhà giả kim' }));
  await userEvent.click(screen.getByRole('menuitem', { name: 'Xem chi tiết' }));
  expect(screen.getByRole('dialog', { name: 'Chi tiết phiếu mượn' })).toHaveTextContent('Nguyễn Minh Anh');
  await userEvent.click(screen.getByRole('button', { name: 'Đóng' }));

  await userEvent.click(within(loanRow).getByRole('button', { name: 'Tùy chọn Nhà giả kim' }));
  await userEvent.click(screen.getByRole('menuitem', { name: 'Đánh dấu đã trả' }));
  expect(within(loanRow).getByText('Đã trả')).toBeInTheDocument();

  const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);
  await userEvent.click(within(loanRow).getByRole('button', { name: 'Tùy chọn Nhà giả kim' }));
  await userEvent.click(screen.getByRole('menuitem', { name: 'Xóa phiếu' }));
  expect(confirmSpy).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('row', { name: /Nhà giả kim.*Nguyễn Minh Anh/ })).not.toBeInTheDocument();
});

test('persists newly registered librarian accounts after reload', async () => {
  const { unmount } = render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));
  await userEvent.type(screen.getByLabelText('Họ và tên'), 'Lan Nguyễn');
  await userEvent.type(screen.getByLabelText('Email'), 'lan@example.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'lanPassword8');
  await userEvent.type(screen.getByLabelText('Nhập lại mật khẩu'), 'lanPassword8');
  await userEvent.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));
  unmount();

  render(<App />);
  await userEvent.type(screen.getByLabelText('Email'), 'lan@example.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'lanPassword8');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

  expect(await screen.findByText('Lan Nguyễn')).toBeInTheDocument();
});

test('deletes books and readers only after confirmation', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText('Email'), 'hdh24052007@gmail.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Huyk58@12');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

  await userEvent.click(screen.getByRole('link', { name: /^kho sách$/i }));
  expect(await screen.findByRole('heading', { name: 'Kho sách' })).toBeInTheDocument();
  const borrowedBookRow = screen.getByRole('row', { name: /Nhà giả kim/ });
  expect(within(borrowedBookRow).getByRole('button', { name: 'Xóa sách Nhà giả kim' })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: /thêm đầu sách/i }));
  await userEvent.type(screen.getByLabelText('Tên sách'), 'Sách cần xóa');
  await userEvent.type(screen.getByLabelText('Tác giả'), 'Tác giả thử');
  await userEvent.click(screen.getByRole('button', { name: /thêm vào kho/i }));
  const removableBookRow = screen.getByRole('row', { name: /Sách cần xóa Tác giả thử/ });

  const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);
  await userEvent.click(within(removableBookRow).getByRole('button', { name: 'Xóa sách Sách cần xóa' }));
  expect(screen.queryByText('Sách cần xóa')).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('link', { name: /^độc giả$/i }));
  expect(await screen.findByRole('heading', { name: 'Độc giả' })).toBeInTheDocument();
  const borrowedReaderRow = screen.getByRole('row', { name: /Nguyễn Minh Anh/ });
  expect(within(borrowedReaderRow).getByRole('button', { name: 'Xóa độc giả Nguyễn Minh Anh' })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: /thêm độc giả/i }));
  await userEvent.type(screen.getByLabelText('Họ và tên'), 'Độc giả cần xóa');
  await userEvent.type(screen.getByLabelText('Email'), 'delete@example.com');
  await userEvent.click(screen.getByRole('button', { name: /lưu độc giả/i }));
  const removableReaderRow = screen.getByRole('row', { name: /Độc giả cần xóa/ });
  await userEvent.click(within(removableReaderRow).getByRole('button', { name: 'Xóa độc giả Độc giả cần xóa' }));
  expect(screen.queryByText('Độc giả cần xóa')).not.toBeInTheDocument();
  expect(confirmSpy).toHaveBeenCalledTimes(2);
});

test('locks and unlocks readers and excludes locked readers from new loans', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText('Email'), 'hdh24052007@gmail.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Huyk58@12');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
  await userEvent.click(screen.getByRole('link', { name: /^độc giả$/i }));
  await screen.findByRole('heading', { name: 'Độc giả' });

  const readerRow = screen.getByRole('row', { name: /Phạm Đức Long/ });
  expect(within(readerRow).getByText('Tạm khóa')).toBeInTheDocument();
  await userEvent.click(within(readerRow).getByRole('button', { name: 'Mở khóa Phạm Đức Long' }));
  expect(within(readerRow).getByText('Hoạt động')).toBeInTheDocument();
  expect(JSON.parse(window.localStorage.getItem('moc-library-readers')).find((reader) => reader.code === 'DG-0405').status).toBe('Hoạt động');

  await userEvent.click(within(readerRow).getByRole('button', { name: 'Tạm khóa Phạm Đức Long' }));
  await userEvent.click(screen.getByRole('link', { name: /mượn & trả/i }));
  await screen.findByRole('heading', { name: 'Mượn & trả' });
  await userEvent.click(screen.getByRole('button', { name: /tạo phiếu mượn/i }));
  expect(screen.queryByRole('option', { name: 'Phạm Đức Long' })).not.toBeInTheDocument();
});

test('statistics are calculated from the current books and loans', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText('Email'), 'hdh24052007@gmail.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Huyk58@12');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
  await userEvent.click(screen.getByRole('link', { name: /^thống kê$/i }));
  await screen.findByRole('heading', { name: 'Thống kê' });

  const totalCopies = initialBooks.reduce((sum, book) => sum + book.total, 0).toLocaleString('vi-VN');
  const fictionCopies = initialBooks.filter((book) => book.category === 'Văn học')
    .reduce((sum, book) => sum + book.total, 0).toLocaleString('vi-VN');
  const currentYear = new Date().getFullYear();
  const currentYearLoans = initialLoans.filter((loan) => Number(loan.borrowed.split('/')[2]) === currentYear).length;
  const genrePanel = screen.getByRole('heading', { name: 'Cơ cấu thể loại' }).closest('section');

  expect(within(genrePanel).getByText(totalCopies)).toBeInTheDocument();
  expect(within(genrePanel).getByText(fictionCopies)).toBeInTheDocument();
  expect(screen.getByText(`Lượt mượn năm ${currentYear}`).parentElement).toHaveTextContent(String(currentYearLoans));
  expect(screen.getByText('Trả đúng hạn').parentElement).toHaveTextContent('—');
});

test('reader totals and borrowed counts use current reader and loan data', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText('Email'), 'hdh24052007@gmail.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Huyk58@12');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
  await userEvent.click(screen.getByRole('link', { name: /^độc giả$/i }));
  await screen.findByRole('heading', { name: 'Độc giả' });

  const activeReaders = initialReaders.filter((reader) => reader.status === 'Hoạt động').length;
  const currentDate = new Date();
  const joinedThisMonth = initialReaders.filter((reader) => {
    const [day, month, year] = reader.joined.split('/').map(Number);
    return day && month === currentDate.getMonth() + 1 && year === currentDate.getFullYear();
  }).length;
  const summary = screen.getByText('Tổng độc giả').parentElement.parentElement;
  const firstReaderRow = screen.getByRole('row', { name: /Nguyễn Minh Anh/ });

  expect(summary).toHaveTextContent(String(initialReaders.length));
  expect(summary).toHaveTextContent(String(activeReaders));
  expect(summary).toHaveTextContent(`+${joinedThisMonth}`);
  expect(within(firstReaderRow).getByText('1 cuốn')).toBeInTheDocument();
});

test('renders the overview and opens dedicated library pages', async () => {
  let appRender = render(<App />);
  expect(screen.getByRole('heading', { name: 'Chào mừng trở lại' })).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Email'), 'hdh24052007@gmail.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Huyk58@12');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));

  expect(screen.getByRole('heading', { name: /tổng quan thư viện/i })).toBeInTheDocument();
  expect(screen.getByText('Nguyễn Minh Anh')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('link', { name: /^kho sách$/i }));
  expect(await screen.findByRole('heading', { name: 'Kho sách' })).toBeInTheDocument();
  expect(screen.getByText('Nhà giả kim')).toBeInTheDocument();
  const borrowedBookRow = screen.getByRole('row', { name: /Nhà giả kim/ });
  await userEvent.click(within(borrowedBookRow).getByRole('button', { name: 'Sửa' }));
  await userEvent.clear(screen.getByLabelText('Tổng số bản'));
  await userEvent.type(screen.getByLabelText('Tổng số bản'), '1');
  await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(screen.getByRole('alert')).toHaveTextContent('6 bản đang được mượn');
  await userEvent.click(screen.getByRole('button', { name: 'Hủy' }));

  await userEvent.click(screen.getByRole('button', { name: /thêm đầu sách/i }));
  await userEvent.type(screen.getByLabelText('Tên sách'), 'Thư viện lúc nửa đêm');
  await userEvent.type(screen.getByLabelText('Tác giả'), 'Matt Haig');
  await userEvent.selectOptions(screen.getByLabelText('Thể loại'), 'Khoa học');
  await userEvent.clear(screen.getByLabelText('Tổng số bản'));
  await userEvent.type(screen.getByLabelText('Tổng số bản'), '5');
  await userEvent.click(screen.getByRole('button', { name: /thêm vào kho/i }));
  expect(await screen.findByText('Thư viện lúc nửa đêm')).toBeInTheDocument();
  expect(screen.getAllByText('Khoa học').length).toBeGreaterThanOrEqual(2);
  let bookRow = screen.getByRole('row', { name: /Thư viện lúc nửa đêm Matt Haig/ });
  expect(within(bookRow).getAllByText('5')).toHaveLength(2);
  await userEvent.click(within(bookRow).getByRole('button', { name: 'Sửa' }));
  await userEvent.clear(screen.getByLabelText('Tên sách'));
  await userEvent.type(screen.getByLabelText('Tên sách'), 'Thư viện lúc nửa đêm mới');
  await userEvent.clear(screen.getByLabelText('Tổng số bản'));
  await userEvent.type(screen.getByLabelText('Tổng số bản'), '8');
  await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText('Thư viện lúc nửa đêm mới')).toBeInTheDocument();
  bookRow = screen.getByRole('row', { name: /Thư viện lúc nửa đêm mới Matt Haig/ });
  expect(within(bookRow).getAllByText('8')).toHaveLength(2);

  await userEvent.click(screen.getByRole('link', { name: /^độc giả$/i }));
  expect(await screen.findByRole('heading', { name: 'Độc giả' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /thêm độc giả/i }));
  await userEvent.type(screen.getByLabelText('Họ và tên'), 'Nguyễn An Bình');
  await userEvent.type(screen.getByLabelText('Email'), 'anbinh@example.com');
  await userEvent.click(screen.getByRole('button', { name: /lưu độc giả/i }));
  expect(await screen.findByText('Nguyễn An Bình')).toBeInTheDocument();
  let readerRow = screen.getByRole('row', { name: /Nguyễn An Bình/ });
  await userEvent.click(within(readerRow).getByRole('button', { name: 'Sửa' }));
  await userEvent.clear(screen.getByLabelText('Họ và tên'));
  await userEvent.type(screen.getByLabelText('Họ và tên'), 'Nguyễn An Bình mới');
  await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText('Nguyễn An Bình mới')).toBeInTheDocument();

  appRender.unmount();
  appRender = render(<App />);
  await userEvent.type(screen.getByLabelText('Email'), 'hdh24052007@gmail.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Huyk58@12');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
  await userEvent.click(screen.getByRole('link', { name: /^kho sách$/i }));
  expect(await screen.findByText('Thư viện lúc nửa đêm mới')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('link', { name: /^độc giả$/i }));
  expect(await screen.findByText('Nguyễn An Bình mới')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('link', { name: /mượn & trả/i }));
  expect(await screen.findByRole('heading', { name: 'Mượn & trả' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /tạo phiếu mượn/i }));
  await userEvent.selectOptions(screen.getByLabelText('Đầu sách'), '978-604-1-19832-4');
  await userEvent.selectOptions(screen.getByLabelText('Độc giả'), 'DG-0006');
  await userEvent.click(screen.getByRole('button', { name: /xác nhận mượn/i }));
  expect(await screen.findByText('5 phiếu')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /quá hạn/i }));
  expect(screen.getByText('Trần Gia Huy')).toBeInTheDocument();
  expect(screen.queryByText('Nguyễn Minh Anh')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Tất cả' }));
  const activeLoanRow = screen.getByRole('row', { name: /Nhà giả kim.*Nguyễn Minh Anh/ });
  await userEvent.click(within(activeLoanRow).getByRole('button', { name: 'Đã trả sách' }));
  expect(within(activeLoanRow).getByText('Đã trả')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('link', { name: /^thống kê$/i }));
  expect(await screen.findByRole('heading', { name: 'Thống kê' })).toBeInTheDocument();

  appRender.unmount();
  render(<App />);
  await userEvent.type(screen.getByLabelText('Email'), 'hdh24052007@gmail.com');
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'Huyk58@12');
  await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
  await userEvent.click(screen.getByRole('link', { name: /mượn & trả/i }));
  expect(await screen.findByText('5 phiếu')).toBeInTheDocument();
  const returnedLoanRow = screen.getByRole('row', { name: /Nhà giả kim.*Nguyễn Minh Anh/ });
  expect(within(returnedLoanRow).getByText('Đã trả')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('link', { name: /^kho sách$/i }));
  await screen.findByRole('heading', { name: 'Kho sách' });
  const returnedBookRow = screen.getByRole('row', { name: /Nhà giả kim/ });
  expect(within(returnedBookRow).getByText('12')).toBeInTheDocument();
}, 15000);
