import PageHeading from '../components/PageHeading';

const genreColors = ['genre-green', 'genre-gold', 'genre-coral', 'genre-blue'];

function parseDate(value) {
    if (typeof value !== 'string') return null;
    const [day, month, year] = value.split('/').map(Number);
    if (!day || !month || !year) return null;
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return date;
}

function StatisticsPage({ books, loans, readers }) {
    const today = new Date();
    const currentYear = today.getFullYear();
    const monthlyBorrowCounts = Array(12).fill(0);
    const monthlyReturnCounts = Array(12).fill(0);

    loans.forEach((loan) => {
        const borrowedDate = parseDate(loan.borrowed);
        if (borrowedDate && borrowedDate.getFullYear() === currentYear) {
            monthlyBorrowCounts[borrowedDate.getMonth()] += 1;
        }

        const returnedDate = parseDate(loan.returnedAt);
        if (returnedDate && returnedDate.getFullYear() === currentYear) {
            monthlyReturnCounts[returnedDate.getMonth()] += 1;
        }
    });

    const borrowedThisYear = monthlyBorrowCounts.reduce((sum, count) => sum + count, 0);
    const recordedReturns = loans.filter((loan) => loan.status === 'Đã trả' && parseDate(loan.returnedAt) && parseDate(loan.due));
    const onTimeReturns = recordedReturns.filter((loan) => parseDate(loan.returnedAt) <= parseDate(loan.due)).length;
    const onTimeRate = recordedReturns.length ? `${((onTimeReturns / recordedReturns.length) * 100).toFixed(1)}%` : '—';

    const currentMonth = today.getMonth();
    const previousMonth = new Date(currentYear, currentMonth - 1, 1);
    const thisMonthBorrowCount = monthlyBorrowCounts[currentMonth];
    const previousMonthBorrowCount = loans.filter((loan) => {
        const borrowedDate = parseDate(loan.borrowed);
        return borrowedDate && borrowedDate.getFullYear() === previousMonth.getFullYear()
            && borrowedDate.getMonth() === previousMonth.getMonth();
    }).length;
    let monthlyGrowth = '—';
    if (previousMonthBorrowCount > 0) {
        const growth = ((thisMonthBorrowCount - previousMonthBorrowCount) / previousMonthBorrowCount) * 100;
        monthlyGrowth = `${growth > 0 ? '+' : ''}${growth.toFixed(1)}%`;
    } else if (thisMonthBorrowCount > 0) {
        monthlyGrowth = 'Mới';
    }

    const categoryCopies = new Map();
    books.forEach((book) => {
        const category = book.category || 'Chưa phân loại';
        categoryCopies.set(category, (categoryCopies.get(category) || 0) + book.total);
    });
    const categories = [...categoryCopies.entries()]
        .map(([label, count], index) => ({ label, count, color: genreColors[index % genreColors.length] }))
        .sort((first, second) => second.count - first.count);
    const largestCategory = categories[0];
    const largestCategoryCopies = largestCategory ? largestCategory.count : 0;
    const totalCopies = books.reduce((sum, book) => sum + book.total, 0);
    const activeReaders = readers.filter((reader) => reader.status === 'Hoạt động').length;
    const maxBorrowCount = Math.max(...monthlyBorrowCounts, ...monthlyReturnCounts, 0);
    const chartMax = Math.max(4, Math.ceil(maxBorrowCount / 4) * 4);
    const chartAxisLabels = [chartMax, Math.round(chartMax * 0.75), Math.round(chartMax * 0.5), 0];

    return <section className="page-view">
        <PageHeading eyebrow="BÁO CÁO THƯ VIỆN" title="Thống kê" titleClassName="statistics-title" description="Số liệu được tổng hợp từ sách, độc giả và phiếu mượn hiện có." />
        <div className="page-summary-strip">
            <div><span>Lượt mượn năm {currentYear}</span><strong>{borrowedThisYear.toLocaleString('vi-VN')}</strong></div>
            <div><span>Trả đúng hạn</span><strong>{onTimeRate}</strong></div>
            <div><span>Tăng trưởng tháng</span><strong className="stock-value">{monthlyGrowth}</strong></div>
        </div>
        <div className="statistics-grid">
            <section className="panel activity-chart">
                <div className="panel-heading"><div><h2>Lưu thông sách</h2><p>Lượt mượn và trả theo tháng</p></div><span className="select-button">Năm {currentYear}</span></div>
                <div className="chart-legend"><span><i className="legend-borrow" /> Mượn sách</span><span><i className="legend-return" /> Trả sách</span></div>
                <div className="chart-area" role="img" aria-label={`Biểu đồ lưu thông sách năm ${currentYear}`}>
                    <div className="chart-y-labels">{chartAxisLabels.map((label, index) => <span key={index}>{label}</span>)}</div>
                    <div className="chart-plot">
                        <div className="chart-gridlines"><i /><i /><i /><i /></div>
                        <div className="chart-bars">{monthlyBorrowCounts.map((borrowCount, index) => {
                            const returnCount = monthlyReturnCounts[index];
                            return <div className="bar-group" key={index}>
                                <span className="bar borrow-bar" title={`Mượn: ${borrowCount}`} style={{ height: `${borrowCount ? Math.max((borrowCount / chartMax) * 100, 2) : 0}%`, display: borrowCount ? 'block' : 'none' }} />
                                <span className="bar return-bar" title={`Trả: ${returnCount}`} style={{ height: `${returnCount ? Math.max((returnCount / chartMax) * 100, 2) : 0}%`, display: returnCount ? 'block' : 'none' }} />
                            </div>;
                        })}</div>
                    </div>
                    <div className="chart-x-labels">{monthlyBorrowCounts.map((_, index) => <span key={index}>T.{index + 1}</span>)}</div>
                </div>
            </section>
            <section className="panel genre-panel">
                <div className="panel-heading"><div><h2>Cơ cấu thể loại</h2><p>Phân bổ số bản trong kho</p></div></div>
                <div className="genre-list">{categories.map((category) => <div className="genre-row" key={category.label}>
                    <div><span>{category.label}</span><strong>{category.count.toLocaleString('vi-VN')}</strong></div>
                    <span className="genre-track"><i className={category.color} style={{ width: `${largestCategoryCopies ? (category.count / largestCategoryCopies) * 100 : 0}%` }} /></span>
                </div>)}</div>
                {categories.length === 0 && <div className="empty-state">Chưa có sách trong kho.</div>}
                <div className="genre-total"><span>Tổng số bản</span><strong>{totalCopies.toLocaleString('vi-VN')}</strong></div>
            </section>
        </div>
        <section className="statistics-note"><span>✳</span><p>{largestCategory ? `${largestCategory.label} hiện có nhiều bản nhất (${largestCategory.count.toLocaleString('vi-VN')} bản).` : 'Chưa có dữ liệu sách để thống kê thể loại.'} Có {activeReaders} độc giả hoạt động trên tổng số {readers.length} độc giả.</p></section>
    </section>;
}

export default StatisticsPage;
