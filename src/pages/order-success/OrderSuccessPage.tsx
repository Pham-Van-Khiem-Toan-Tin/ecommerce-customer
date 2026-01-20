import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
    RiCheckboxCircleFill, RiFileList3Line, RiShoppingBagLine,
    RiTruckLine, RiCloseCircleFill, RiLoader4Line, RiErrorWarningLine
} from "react-icons/ri";
import { useGetOrderByNumberQuery } from "../../features/order/order.api";
import "./order-success.scss";

const OrderSuccessPage = () => {
    const [searchParams] = useSearchParams();
    const orderNo = searchParams.get("orderNo");
    const statusParam = searchParams.get("status");

    const [pollCount, setPollCount] = useState(0);
    const [isFinished, setIsFinished] = useState(false); // Cờ hiệu để dừng polling
    
    const MAX_POLLS = 20;
    const STOP_POLLING_STATUSES = ['PAID', 'CONFIRMED', 'SHIPPING', 'DELIVERED', 'CANCELLED'];
    const pollingInterval = isFinished ? 0 : 3000;
    // 1. Gọi Hook: pollingInterval sẽ phụ thuộc vào isFinished
    const { data: order, isError, isFetching } = useGetOrderByNumberQuery(orderNo || "", {
        // Vẫn gọi API để lấy thông tin đơn hàng, nhưng chỉ Polling nếu không phải COD
        skip: !orderNo || isFinished,
        pollingInterval: pollingInterval,
    });

    // 2. Effect để kiểm tra điều kiện dừng
    useEffect(() => {
        // Chỉ cập nhật nếu chưa "Finished" để tránh cascading renders
        if (order && !isFinished) {
            // ĐIỀU KIỆN MỚI: Nếu là COD thì dừng Polling ngay lập tức
            const isCOD = order.paymentMethod === 'COD';
            
            const shouldStop = 
                isCOD || // Nếu là COD thì không cần đợi thanh toán
                isError || 
                pollCount >= MAX_POLLS || 
                STOP_POLLING_STATUSES.includes(order.status);

            if (shouldStop) {
                const timeoutId = setTimeout(() => setIsFinished(true), 0);
                return () => clearTimeout(timeoutId);
            }
        }
    }, [order, isError, pollCount, isFinished]);

    // 3. Theo dõi số lần thử
    // 3. Theo dõi số lần thử mỗi khi fetch lại
useEffect(() => {
    // Chỉ tăng count khi isFetching chuyển sang true (bắt đầu một request mới)
    if (isFetching && !isFinished) {
        const timeoutId = setTimeout(() => {
            setPollCount(prev => prev + 1);
        }, 0);
        
        return () => clearTimeout(timeoutId);
    }
}, [isFetching, isFinished]);

    const isPaymentSuccess = order?.paymentMethod === 'COD' || statusParam === "success";

    return (
        <div className="order-success-page container py-5">
            <div className="success-card shadow-sm mx-auto" style={{ maxWidth: '600px' }}>

                {/* 1. ICON & TIÊU ĐỀ */}
                <div className={`icon-box text-center mb-4 ${!isPaymentSuccess ? 'text-danger' : 'text-success'}`}>
                    {isPaymentSuccess ? <RiCheckboxCircleFill size={80} /> : <RiCloseCircleFill size={80} />}
                    <h2 className="fw-bold mt-3">
                        {isPaymentSuccess ? "Đặt hàng thành công!" : "Thanh toán thất bại"}
                    </h2>
                </div>

                <div className="order-id-badge text-center mb-4">
                    <span className="badge bg-light text-dark p-2 fs-6">
                        Mã đơn hàng: <strong>{orderNo}</strong>
                    </span>
                </div>

                {/* 2. TRẠNG THÁI CHI TIẾT */}
                {isPaymentSuccess && (
                    <div className="payment-status-checker text-center mb-4 p-3 bg-light rounded">
                        {order?.status === 'PENDING' && pollingInterval > 0 ? (
                            <div className="status-loading d-flex align-items-center justify-content-center gap-2">
                                <RiLoader4Line className="spin" />
                                <span>Đang xác nhận thanh toán ({pollCount}/{MAX_POLLS})...</span>
                            </div>
                        ) : order?.status === 'PAID' || order?.status === 'CONFIRMED' ? (
                            <div className="status-done text-success fw-bold">
                                <RiCheckboxCircleFill className="me-1" /> Giao dịch đã được xác nhận!
                            </div>
                        ) : pollCount >= MAX_POLLS ? (
                            <div className="status-timeout text-muted small">
                                <RiErrorWarningLine /> Hệ thống đang xử lý, vui lòng kiểm tra lại sau ít phút.
                            </div>
                        ) : null}
                    </div>
                )}

                {!isPaymentSuccess && (
                    <div className="alert alert-danger">
                        <RiErrorWarningLine className="me-2" />
                        Giao dịch không thành công. Bạn có thể thử lại trong phần lịch sử đơn hàng.
                    </div>
                )}

                {/* 3. THÔNG TIN QUY TRÌNH */}
                <div className="info-steps row g-3 mt-2">
                    <div className="col-6">
                        <div className="d-flex align-items-start gap-2">
                            <RiFileList3Line size={24} className="text-primary" />
                            <div>
                                <h6 className="mb-0 small fw-bold">Xác nhận đơn</h6>
                                <p className="small text-muted mb-0">Tự động xử lý</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="d-flex align-items-start gap-2">
                            <RiTruckLine size={24} className="text-primary" />
                            <div>
                                <h6 className="mb-0 small fw-bold">Giao hàng</h6>
                                <p className="small text-muted mb-0">Dự kiến 2-4 ngày</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 4. NÚT ĐIỀU HƯỚNG */}
                <div className="action-buttons d-flex gap-2 mt-5">
                    <Link to="/my-orders" className="btn-app rounded btn-outline-dark flex-grow-1">
                        Xem đơn hàng
                    </Link>
                    <Link to="/" className="btn-app rounded btn-app--link flex-grow-1">
                        <RiShoppingBagLine className="me-1" /> Tiếp tục mua sắm
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default OrderSuccessPage;