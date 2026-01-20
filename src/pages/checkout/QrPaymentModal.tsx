import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";
import { useNavigate } from "react-router";
import { RiLoader4Line, RiCheckboxCircleFill } from "react-icons/ri";
import { useGetOrderByNumberQuery } from "../../features/order/order.api";
import { formatCurrency } from "../../utils/format.utils";

interface QrModalProps {
    show: boolean;
    onHide: () => void;
    paymentUrl: string;
    orderNo: string;
    amount: number;
}

const QrPaymentModal = ({ show, onHide, paymentUrl, orderNo, amount }: QrModalProps) => {
    const navigate = useNavigate();
    const [pollCount, setPollCount] = useState(0);
    const MAX_POLLS = 60;

    // Bổ sung: refetchOnMountOrArgChange để xóa cache cũ
    const { data: response, isFetching, isError } = useGetOrderByNumberQuery(orderNo, {
        skip: !show || !orderNo || pollCount >= MAX_POLLS,
        pollingInterval: 3000,
        refetchOnMountOrArgChange: true,
    });

    // Cần kiểm tra kỹ response.data hay response dựa trên API thực tế của bạn
    // Giả sử API trả về trực tiếp Object IOrderDetailsResponse
    const orderStatus = response?.status;

    const isPaid = orderStatus === 'PAID';
    const isExpired = pollCount >= MAX_POLLS;

    // DEBUG: Log để kiểm tra tại sao nó nhảy trang
    useEffect(() => {
        if (show) {
            console.log("=== QR Modal Check ===");
            console.log("OrderNo:", orderNo);
            console.log("Current Status:", orderStatus);
            console.log("Is Paid:", isPaid);
        }
    }, [show, orderStatus, isPaid]);

    useEffect(() => {
        let timer: any;
        // Chỉ tăng count nếu đang fetch và CHƯA thành công
        if (isFetching && !isPaid && !isExpired && !isError) {
            timer = setTimeout(() => {
                setPollCount(prev => prev + 1);
            }, 0);
        }
        return () => clearTimeout(timer);
    }, [isFetching, isPaid, isExpired, isError]);

    useEffect(() => {
        // CHỈ navigate khi isPaid là true VÀ không phải đang trong trạng thái loading lần đầu
        if (isPaid && !isFetching) {
            const timer = setTimeout(() => {
                onHide();
                navigate(`/order-success?orderNo=${orderNo}&status=success`);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [isPaid, isFetching, orderNo, navigate, onHide]);
    return (
        <Modal show={show} onHide={onHide} centered backdrop="static" keyboard={false}>
            <Modal.Header closeButton={!isFetching}>
                <Modal.Title className="fs-5 fw-bold">Thanh toán qua mã QR</Modal.Title>
            </Modal.Header>
            <Modal.Body className="text-center p-4">
                {orderStatus === 'PAID' ? (
                    <div className="py-4">
                        <RiCheckboxCircleFill size={80} className="text-success mb-3" />
                        <h4 className="fw-bold">Thanh toán thành công!</h4>
                        <p className="text-muted">Đang chuyển hướng về trang đơn hàng...</p>
                    </div>
                ) : (
                    <>
                        <p className="mb-3">Vui lòng quét mã QR bên dưới để thanh toán</p>
                        <div className="qr-wrapper border p-3 mb-4 mx-auto" style={{ maxWidth: '280px', background: '#fff' }}>
                            <img src={paymentUrl} alt="QR Code SePay" className="img-fluid" />
                        </div>
                        <div className="payment-info-box bg-light p-3 rounded text-start mb-3">
                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted small">Số tiền:</span>
                                <span className="fw-bold text-danger">{formatCurrency(amount)}</span>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span className="text-muted small">Nội dung:</span>
                                <span className="fw-bold">TZORD {orderNo}</span>
                            </div>
                        </div>
                        <div className="d-flex align-items-center justify-content-center gap-2 text-primary mt-3">
                            <RiLoader4Line className="spin" />
                            <span className="small fw-bold">Đang chờ xác nhận giao dịch...</span>
                        </div>
                    </>
                )}
            </Modal.Body>
        </Modal>
    );
};

export default QrPaymentModal;