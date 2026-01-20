import React, { useState } from 'react';
import { useGetMyOrdersQuery } from '../../features/order/order.api';
import { RiShoppingBag3Line, RiTimeLine, RiMoneyDollarCircleLine, RiArrowRightSLine, RiArrowLeftSLine } from 'react-icons/ri';
import { Link } from 'react-router';
import OrderDetail from './OrderDetail';

const MyOrdersPage = () => {
    const [page, setPage] = useState(0);
    const pageSize = 5;
    const { data, isLoading, isError } = useGetMyOrdersQuery({ page, size: 5 });
    const renderPagination = () => {
        if (!data || data.page.totalPages <= 1) return null;

        const pages = [];
        for (let i = 0; i < data.page.totalPages; i++) {
            pages.push(
                <li key={i} className={`page-item ${page === i ? 'active' : ''}`}>
                    <button className="page-link shadow-none" onClick={() => setPage(i)}>
                        {i + 1}
                    </button>
                </li>
            );
        }
        return pages;
    };
    const [selectedOrderNo, setSelectedOrderNo] = useState<string | null>(null);
    if (isLoading) return <div className="text-center py-5">Đang tải lịch sử đơn hàng...</div>;
    if (isError) return <div className="text-center py-5 text-danger">Không thể tải dữ liệu đơn hàng.</div>;

    return (
        <div className="container py-4">
            {selectedOrderNo ? (
                // Nếu đã chọn mã đơn hàng, hiển thị trang Chi tiết
                <OrderDetail
                    orderNo={selectedOrderNo}
                    onBack={() => setSelectedOrderNo(null)}
                />
            ) : (
                <>
                    <h4 className="fw-bold mb-4 d-flex align-items-center gap-2">
                        <RiShoppingBag3Line className="text-primary" /> Lịch sử mua hàng
                    </h4>

                    {/* DANH SÁCH ĐƠN HÀNG */}
                    <div className="order-list d-flex flex-column gap-3 mb-4">
                        {data?.content.length === 0 ? (
                            <div className="text-center py-5 bg-light rounded-4">
                                <p className="text-muted">Bạn chưa có đơn hàng nào.</p>
                                <Link to="/" className="btn btn-primary rounded-pill">Mua sắm ngay</Link>
                            </div>
                        ) : (
                            data?.content.map((order) => (
                                <div key={order.orderNumber} className="card border-0 shadow-sm rounded-4 overflow-hidden">
                                    {/* ... Phần nội dung Card giữ nguyên như trước ... */}
                                    <div className="card-header bg-white border-bottom py-3 d-flex justify-content-between">
                                        <span className="fw-bold">#{order.orderNumber}</span>
                                        <span className={`badge ${getStatusBadgeClass(order.status)}`}>{order.status}</span>
                                    </div>
                                    <div className="card-body">
                                        {/* Hiển thị sản phẩm tóm tắt */}
                                        <div className="d-flex gap-3 align-items-center">
                                            <img src={order.items[0]?.productThumbnail} className="rounded-3" style={{ width: '60px' }} alt="" />
                                            <div className="flex-grow-1">
                                                <h6 className="mb-0">{order.items[0]?.productName}</h6>
                                                <small className="text-muted">Tổng cộng: {order.totalItemsCount} sản phẩm</small>
                                            </div>
                                            <div className="fw-bold text-danger">{order.finalAmount.toLocaleString()}đ</div>
                                        </div>
                                    </div>
                                    <div className="card-footer bg-white border-0 d-flex justify-content-end gap-2 pb-3">
                                        <button onClick={() => setSelectedOrderNo(order.orderNumber)} className="btn-app btn-app--sm btn-app--outline rounded-pill px-3">Chi tiết</button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* BỘ PHÂN TRANG (PAGINATION) */}
                    {data && data.page.totalPages > 1 && (
                        <nav aria-label="Page navigation" className="d-flex justify-content-center mt-5">
                            <ul className="pagination pagination-md">
                                {/* Nút Về Trước */}
                                <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link rounded-start-pill px-3"
                                        onClick={() => setPage(p => Math.max(0, p - 1))}
                                    >
                                        <RiArrowLeftSLine />
                                    </button>
                                </li>

                                {/* Danh sách số trang */}
                                {renderPagination()}

                                {/* Nút Kế Tiếp */}
                                <li className={`page-item ${page >= data.page.totalPages - 1 ? 'disabled' : ''}`}>
                                    <button
                                        className="page-link rounded-end-pill px-3"
                                        onClick={() => setPage(p => Math.min(data.page.totalPages - 1, p + 1))}
                                    >
                                        <RiArrowRightSLine />
                                    </button>
                                </li>
                            </ul>
                        </nav>
                    )}
                </>
            )}

        </div>
    );
};

const getStatusBadgeClass = (status: string) => {
    switch (status) {
        case 'DELIVERED': return 'text-bg-success';
        case 'PENDING': return 'text-bg-warning';
        case 'CANCELLED': return 'text-bg-danger';
        default: return 'text-bg-info';
    }
};

export default MyOrdersPage;