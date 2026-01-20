import { useState } from 'react'; // 1. Thêm useState
import { useGetOrderByNumberQuery } from '../../features/order/order.api';
import { RiArrowLeftLine, RiMapPinLine, RiBankCardLine, RiChatCheckLine } from 'react-icons/ri';
import ReviewModal from './ReviewModal'; // 2. Import Modal đã viết ở bước trước

interface Props {
    orderNo: string;
    onBack: () => void;
}

const OrderDetail = ({ orderNo, onBack }: Props) => {
    const { data: order, isLoading } = useGetOrderByNumberQuery(orderNo);

    // 3. State quản lý đóng/mở Modal
    const [showReview, setShowReview] = useState(false);

    if (isLoading) return <div className="text-center py-5">Đang tải chi tiết đơn hàng...</div>;
    if (!order) return <div className="text-center py-5">Không tìm thấy thông tin đơn hàng.</div>;

    // 4. Kiểm tra điều kiện để hiện nút đánh giá
    const isDelivered = order.status === 'DELIVERED';
    const isAllItemsReviewed = order.items.every(item => item.reviewed);
    console.log({ order });

    return (
        <div className="order-detail-nested">
            {/* 1. Header với nút quay lại */}
            <div className="d-flex align-items-center gap-3 mb-4">
                <button onClick={onBack} className="btn btn-light rounded-circle p-2 shadow-sm">
                    <RiArrowLeftLine size={20} />
                </button>
                <h5 className="fw-bold mb-0">Chi tiết đơn hàng: #{orderNo}</h5>
            </div>

            <div className="row g-4">
                {/* 2. Cột trái: Thông tin sản phẩm & Thanh toán */}
                <div className="col-lg-8">
                    <div className="card border-0 shadow-sm rounded-4 mb-4">
                        <div className="card-body p-4">
                            <h6 className="fw-bold mb-4">Sản phẩm</h6>
                            {order.items.map((item) => (
                                <div key={item.variantName} className="d-flex gap-3 mb-3 pb-3 border-bottom last-child-border-0">
                                    <img src={item.thumbnail} alt="" className="rounded-3" style={{ width: '80px', height: '80px', objectFit: 'cover' }} />
                                    <div className="flex-grow-1">
                                        <div className="fw-bold">{item.productName}</div>
                                        <div className="small text-muted">{item.variantName}</div>
                                        <div className="small">Số lượng: x{item.quantity}</div>
                                    </div>
                                    <div className="text-end fw-bold">
                                        {(item.unitPrice * item.quantity).toLocaleString()}đ
                                    </div>
                                </div>
                            ))}

                            <div className="mt-4 ms-auto" style={{ maxWidth: '300px' }}>
                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-muted">Tổng tiền hàng:</span>
                                    <span>{order.finalAmount.toLocaleString()}đ</span>
                                </div>
                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-muted">Phí vận chuyển:</span>
                                    <span>Miễn phí</span>
                                </div>
                                <div className="d-flex justify-content-between border-top pt-2 mt-2 fw-bold text-danger fs-5">
                                    <span>Tổng thanh toán:</span>
                                    <span>{order.finalAmount.toLocaleString()}đ</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. Cột phải: Thông tin nhận hàng & Trạng thái */}
                <div className="col-lg-4">
                    {/* Trạng thái đơn hàng */}
                    <div className="card border-0 shadow-sm rounded-4 mb-4 bg-primary text-white">
                        <div className="card-body p-4">
                            <h6 className="small text-white-50 text-uppercase fw-bold">Trạng thái hiện tại</h6>
                            <div className="d-flex justify-content-between align-items-center gap-3 mb-2">
                                <h4 className="fw-bold mb-0">{order.status}</h4>

                            </div>
                            {/* NÚT ĐÁNH GIÁ: Chỉ hiện khi đã giao hàng */}
                            {isDelivered && (
                                isAllItemsReviewed ? (
                                    // Hiển thị trạng thái đã đánh giá (không cho bấm nữa)
                                    <button className="status status--primary fw-bold d-flex align-items-center gap-1" disabled>
                                        <RiChatCheckLine size={18} /> Đã đánh giá
                                    </button>
                                ) : (
                                    // Chỉ hiện nút Đánh giá khi chưa đánh giá hết
                                    <button
                                        className="btn btn-warning btn-sm fw-bold shadow-sm d-flex align-items-center gap-1"
                                        onClick={() => setShowReview(true)}
                                    >
                                        <RiChatCheckLine size={18} /> Đánh giá
                                    </button>
                                )
                            )}

                            <hr className="my-3 opacity-25" />
                            <div className="small">
                                Thanh toán: <strong>{order.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chờ thanh toán'}</strong>
                            </div>
                        </div>
                    </div>

                    {/* Địa chỉ nhận hàng */}
                    <div className="card border-0 shadow-sm rounded-4 mb-4">
                        <div className="card-body p-4">
                            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                                <RiMapPinLine className="text-primary" /> Địa chỉ nhận hàng
                            </h6>
                            <div className="small">
                                <p className="mb-1 fw-bold">Người nhận: {order.receiverName || 'N/A'}</p>
                                <p className="mb-1">SĐT: {order.phoneNumber || 'N/A'}</p>
                                <p className="mb-0 text-muted">{order.fullAddress}</p>
                            </div>
                        </div>
                    </div>

                    {/* Phương thức thanh toán */}
                    <div className="card border-0 shadow-sm rounded-4">
                        <div className="card-body p-4">
                            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                                <RiBankCardLine className="text-primary" /> Phương thức thanh toán
                            </h6>
                            <div className="small">
                                <strong>{order.paymentMethod}</strong>
                                <p className="text-muted mb-0 mt-1">Giao dịch an toàn qua TechZone Payment.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 5. Khởi tạo Modal Review */}
            <ReviewModal
                show={showReview}
                onHide={() => setShowReview(false)}
                orderNo={orderNo}
            />
        </div>
    );
};

export default OrderDetail;