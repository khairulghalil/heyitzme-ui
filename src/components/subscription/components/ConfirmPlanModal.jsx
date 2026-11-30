import { Modal } from "react-bootstrap";

function ConfirmPlanModal({ show, plan, onClose, onConfirm }) {
  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      className="confirmPlanModal"
    >
      <Modal.Body className="confirm-plan-body text-start p-4">
        <div className="d-flex header-wrapper justify-content-between mb-4 pb-3">
          <div className="d-flex">
            <div className="icon me-3">
              <i className="bi bi-info"></i>
            </div>
            <h2 className="modal-app-header align-self-center fw-bold">
              Subscribe
            </h2>
          </div>
          <div className="d-flex justify-content-center">
            <div className="subscription-badge-wrapper confirm-badge text-end">
              {plan && (
                <span className={`${plan.type} mb-0`}>
                  <i className="badge-icon">{plan.badge}</i> {plan.title}
                </span>
              )}
            </div>
          </div>
        </div>
        <p>Are you sure you want to subscribe to this plan?</p>
        <span>
          <i className="bi bi-exclamation-circle-fill me-2"></i>You cannot
          downgrade your plan once payment is made. You can only downgrade your
          plan on your next renewal.
        </span>
        <div className="d-flex justify-content-center gap-2">
          <button
            className="btn btn-secondary my-2 mt-3"
            onClick={onClose}
          >
            No
          </button>
          <button className="btn btn-primary my-2 mt-3" onClick={onConfirm}>
            Yes
          </button>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default ConfirmPlanModal;
