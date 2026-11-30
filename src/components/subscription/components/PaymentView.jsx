import { Offcanvas } from "react-bootstrap";
import * as logo from "../../../assets/img/logo";

function PaymentView({ planSelected }) {
  return (
    <Offcanvas.Body className="subscription-body text-center pt-0">
      <div className="subscription-title d-flex flex-column align-items-center mb-0">
        <span>Payment</span>
        <img className="subscription-logo" src={logo.logo} alt="HeyItzMe" />
        <p>Complete payment to activate your subscription</p>
      </div>

      <div className="d-flex justify-content-center">
        <div className="subscription-badge-wrapper payment-badge text-end">
          <span className={planSelected.type}>
            <i className="badge-icon">{planSelected.badge}</i>{" "}
            {planSelected.title}
          </span>
        </div>
      </div>

      <div className="subscription-card payment-wrapper mb-3">
        <div className="subscription-card-payment">
          <div className="d-flex referral justify-content-between input-flex mt-4 mb-2">
            <span className="key-label">Referral Code</span>
            <div className="d-flex w-100">
              <input type="text" className="form-control text-uppercase" />
              <button className="btn btn-primary ms-2 search-ref-btn">
                <i className="bi bi-search"></i>
              </button>
            </div>
          </div>
          <div className="d-flex justify-content-between input-flex mt-2">
            <span className="key-label align-self-start subs-period">
              Subscription Period
            </span>
            <div className="d-flex w-100 flex-column">
              <input
                type="text"
                className="form-control"
                value="1 Year 8 Months"
              />
              <p className="valid-until">
                Valid Until <span>16 August 2028</span>
              </p>
            </div>
          </div>

          <hr />

          <div className="payment-info-wrapper mt-4">
            <div className="d-flex justify-content-between payment-info mt-2">
              <p>Subscription Price</p>
              <span>RM 25.00 x 1</span>
            </div>
            <div className="d-flex justify-content-between payment-info mt-2">
              <p>Promotion Discount</p>
              <span>RM 0</span>
            </div>
            <div className="d-flex justify-content-between payment-info mt-2">
              <p>Referral Discount</p>
              <span>RM 0</span>
            </div>
            <div className="d-flex justify-content-between payment-info total-price mt-2">
              <p>Total Price</p>
              <span>RM 25.00</span>
            </div>
          </div>

          <hr />

          <div className="payment-method-wrapper mt-4">
            <div className="d-flex justify-content-between input-flex mt-2">
              <span className="key-label align-self-start subs-period">
                Payment Method
              </span>
              <div className="d-flex w-100 flex-column">
                <input
                  type="text"
                  className="form-control"
                  value="Online Banking"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Offcanvas.Body>
  );
}

export default PaymentView;
