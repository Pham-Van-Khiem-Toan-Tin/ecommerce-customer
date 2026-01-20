import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css'; // CSS mặc định của react-tabs

// React Bootstrap Components
import { Container, Row, Col, Card, Button, Form, Image, Badge, ListGroup } from 'react-bootstrap';

// Icons
import { 
  RiUserLine, RiWallet3Line, RiFileList3Line, RiMapPinLine, 
  RiNotification3Line, RiLogoutBoxRLine, RiPencilFill, RiShieldCheckLine 
} from "react-icons/ri";

// API & Custom Components
import { useGetMyProfileQuery } from '../../features/profile/profile.api'; // Sửa lại path cho đúng
import EditProfileModal from './EditProfileModal'; // Modal sửa hồ sơ (đã làm ở bước trước)
import "./profile.scss"; // CSS tùy chỉnh thêm (nếu cần)
import AddressBook from './AdressBook';
import MyOrdersPage from '../order/OrderPage';

const Profile = () => {
  const navigate = useNavigate();
  const { data: user, isLoading } = useGetMyProfileQuery();
  
  // State quản lý Tabs & Modal
  const [tabIndex, setTabIndex] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);

  // Xử lý chuyển Tab
  const handleSelectTab = (index: number) => {
    // Nếu click vào Tab index 1 (Ví TechZone) -> Chuyển trang
    if (index === 1) {
      navigate('/my-wallet');
      return false; // Chặn react-tabs đổi UI
    }
    setTabIndex(index);
  };

  if (isLoading) return <div className="text-center py-5">Đang tải dữ liệu...</div>;

  return (
    <div className="py-5 profile-page">
      <Tabs 
        className="bg-transparent"
        selectedIndex={tabIndex} 
        onSelect={handleSelectTab}
        selectedTabClassName="active-tab-border" // Class CSS custom (xem bên dưới)
      >
        <Row className="g-4 mx-0">
          
          {/* --- LEFT SIDEBAR --- */}
          <Col lg={3} md={4}>
            
            {/* 1. User Info Card */}
            <Card className="border-0 shadow-sm mb-4 text-center bg-white">
              <Card.Body>
                <div className="position-relative d-inline-block mb-3">
                  <Image 
                    src={user?.avatarUrl || "https://i.pravatar.cc/150?img=12"} 
                    roundedCircle 
                    style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                  />
                </div>
                
                <h6 className="fw-bold mb-0">{String(user?.firstName) + " " + String(user?.lastName) || "Người dùng"}</h6>
                <small className="text-muted">{user?.email}</small>

                <div className="mt-3 pt-3 border-top d-flex justify-content-between align-items-center px-2">
                   <small className="text-muted">Số dư ví</small>
                   <span className="fw-bold text-danger">
                      {user?.walletBalance ? user.walletBalance.toLocaleString('vi-VN') : 0} ₫
                   </span>
                </div>
              </Card.Body>
            </Card>

            {/* 2. Navigation Menu */}
            <Card className="border-0 shadow-sm">
              <TabList as={ListGroup} variant="flush" className="p-0 border-0">
                
                {/* Tab 0: Hồ sơ */}
                <Tab className="list-group-item bg-white ps-4 list-group-item-action border-0 py-3 cursor-pointer d-flex align-items-center">
                  <RiUserLine className="me-3" size={20} /> Hồ Sơ Của Tôi
                </Tab>

                {/* Tab 1: Ví (Redirect) */}
                <Tab className="list-group-item bg-white ps-4 list-group-item-action border-0 py-3 cursor-pointer d-flex align-items-center">
                  <RiWallet3Line className="me-3" size={20} /> Ví TechZone
                </Tab>

                {/* Tab 2: Đơn hàng */}
                <Tab className="list-group-item bg-white ps-4 list-group-item-action border-0 py-3 cursor-pointer d-flex align-items-center">
                  <RiFileList3Line className="me-3" size={20} /> Lịch Sử Đơn Hàng
                </Tab>

                {/* Tab 3: Địa chỉ */}
                <Tab className="list-group-item bg-white ps-4 list-group-item-action border-0 py-3 cursor-pointer d-flex align-items-center">
                  <RiMapPinLine className="me-3" size={20} /> Sổ Địa Chỉ
                </Tab>

                <Tab className="list-group-item bg-white ps-4 list-group-item-action border-0 py-3 cursor-pointer d-flex align-items-center">
                  <RiNotification3Line className="me-3" size={20} /> Thông Báo
                </Tab>

                {/* Nút Logout */}
                <div 
                    className="list-group-item bg-white ps-4 list-group-item-action border-0 py-3 text-danger cursor-pointer d-flex align-items-center"
                    onClick={() => { /* Logic Logout */ }}
                >
                  <RiLogoutBoxRLine className="me-3" size={20} /> Đăng Xuất
                </div>
              </TabList>
            </Card>
          </Col>

          {/* --- RIGHT CONTENT --- */}
          <Col lg={9} md={8}>
            
            {/* === PANEL 0: HỒ SƠ CÁ NHÂN === */}
            <TabPanel className="">
              <Card className="border-0 shadow-sm">
                <Card.Body className="p-4 bg-white rounded-4">
                  
                  {/* Header */}
                  <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                    <div>
                      <h5 className="fw-bold mb-1">Hồ Sơ Của Tôi</h5>
                      <small className="text-muted">Quản lý thông tin hồ sơ để bảo mật tài khoản</small>
                    </div>
                    <Button variant="outline-danger" size="sm" onClick={() => setShowEditModal(true)}>
                       <RiPencilFill className="me-1"/> Chỉnh Sửa
                    </Button>
                  </div>

                  {/* Form Hiển Thị (Read Only) */}
                  <Form>
                    <Row className="mb-3">
                        <Form.Label column sm="3" className="text-muted fw-bold small">
                            HỌ VÀ TÊN
                        </Form.Label>
                        <Col sm="9">
                            <Form.Control plaintext readOnly defaultValue={user?.firstName + " " + String(user?.lastName)} className="fw-bold text-dark" />
                        </Col>
                    </Row>

                    <Row className="mb-3">
                        <Form.Label column sm="3" className="text-muted fw-bold small">
                            EMAIL
                        </Form.Label>
                        <Col sm="9" className="d-flex align-items-center">
                            <Form.Control plaintext readOnly defaultValue={user?.email} className="w-auto me-2" />
                            {/* Giả sử user có trường verifyEmail */}
                            <Badge bg="success" className="d-flex align-items-center">
                                <RiShieldCheckLine className="me-1"/> Đã xác thực
                            </Badge>
                        </Col>
                    </Row>

                    <Row className="mb-3">
                        <Form.Label column sm="3" className="text-muted fw-bold small">
                            SỐ ĐIỆN THOẠI
                        </Form.Label>
                        <Col sm="9">
                            <Form.Control 
                                plaintext readOnly 
                                defaultValue={user?.phone || "Chưa cập nhật"} 
                                className={!user?.phone ? "text-muted fst-italic" : ""}
                            />
                        </Col>
                    </Row>

                    <Row className="mb-3">
                        <Form.Label column sm="3" className="text-muted fw-bold small">
                            NGÀY THAM GIA
                        </Form.Label>
                        <Col sm="9">
                            <Form.Control plaintext readOnly defaultValue={user?.joinDate || "20/10/2025"} />
                        </Col>
                    </Row>
                  </Form>

                </Card.Body>
              </Card>
            </TabPanel>

            {/* === PANEL 1: VÍ (Placeholder để redirect) === */}
            <TabPanel><div/></TabPanel>
           
            {/* === PANEL 2: ĐƠN HÀNG === */}
            <TabPanel>
                 <MyOrdersPage />
            </TabPanel>

            {/* === PANEL 3: SỔ ĐỊA CHỈ === */}
            <TabPanel>
                 <AddressBook />
            </TabPanel>

            <TabPanel><div/></TabPanel>

          </Col>
        </Row>
      </Tabs>

      {/* --- MODAL CHỈNH SỬA (Ẩn/Hiện) --- */}
      <EditProfileModal 
        show={showEditModal} 
        onClose={() => setShowEditModal(false)}
        currentFirstName={user?.firstName || ""}
        currentLastName={user?.lastName || ""}
        currentAvatar={user?.avatarUrl || ""}
        currentPhone={user?.phone || ""}
      />

    </div>
  );
};

export default Profile;