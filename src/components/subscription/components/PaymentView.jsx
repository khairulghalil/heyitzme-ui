import { useEffect, useState } from "react";
import { Dropdown, Modal, Offcanvas } from "react-bootstrap";
import * as logo from "../../../assets/img/logo";
import * as bankLogo from "../../../assets/img/bank-logo";
import { bankList } from "../../../constants";

const FPX_BANKS = bankList;

function PaymentView({ planSelected, type }) {
  const [selectedBank, setSelectedBank] = useState("");
  const [bankSearch, setBankSearch] = useState("");
  const [showBankModal, setShowBankModal] = useState(false);
  const [activeBankType, setActiveBankType] = useState("personal");
  const [selectedPaymentType, setSelectedPaymentType] =
    useState("onlineBanking");
  const [selectedSubsPeriod, setSelectedSubsPeriod] = useState("1");
  const filteredBanks = FPX_BANKS.filter(
    (bank) =>
      bank.name.toLowerCase().includes(bankSearch.trim().toLowerCase()) &&
      (activeBankType === "personal"
        ? bank.category === "fpx"
        : bank.category !== "fpx"),
  );

  const paymentType = [
    {
      type: "onlineBanking",
      label: "Online Banking",
    },
    {
      type: "card",
      label: "Card Payment",
    },
    {
      type: "ewallet",
      label: "eWallet",
    },
    {
      type: "duitNowQR",
      label: "DuitNow QR",
    },
  ];

  const subsPeriod = [
    {
      type: "1",
      label: "1 Year",
    },
    {
      type: "2",
      label: "2 Years",
    },
  ];

  useEffect(() => {
    if (!showBankModal) return undefined;

    const preventBackgroundScroll = (event) => {
      if (!event.target.closest?.(".bank-picker-list")) {
        event.preventDefault();
      }
    };

    document.addEventListener("touchmove", preventBackgroundScroll, {
      passive: false,
    });

    return () => {
      document.removeEventListener("touchmove", preventBackgroundScroll);
    };
  }, [showBankModal]);

  useEffect(() => {
    const bankListElement = document.querySelector(".bank-picker-list");
    if (bankListElement) {
      bankListElement.scrollTop = 0;
    }
  }, [activeBankType]);

  const handleSelectBank = (bank) => {
    setSelectedBank(bank);
    setShowBankModal(false);
    setBankSearch("");
  };

  const handleCloseBankModal = () => {
    setShowBankModal(false);
    setTimeout(() => {
      setBankSearch("");

      if (!selectedBank) {
        setActiveBankType("personal");
      } else {
        setActiveBankType(
          selectedBank?.category === "fpx" ? "personal" : "business",
        );
      }
    }, 300);
  };

  return (
    <>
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
                {type === "update" && (
                  <input
                    type="text"
                    className="form-control subs-period-input"
                    value="1 Year 7 Months"
                    readOnly
                  />
                )}
                {type === "create" && (
                  <div className="payment-dropdown">
                    <Dropdown>
                      <Dropdown.Toggle
                        id="payment-method"
                        className="form-control w-100 payment-type-toggle"
                        aria-label="Payment Method"
                      >
                        {
                          subsPeriod.find(
                            (method) => method.type === selectedSubsPeriod,
                          )?.label
                        }
                        <i
                          className="bi bi-chevron-down down-arrow"
                          aria-hidden="true"
                        />
                      </Dropdown.Toggle>
                      <Dropdown.Menu className="w-100">
                        {subsPeriod.map((method) => (
                          <Dropdown.Item
                            key={method.type}
                            active={method.type === selectedSubsPeriod}
                            onClick={() => setSelectedSubsPeriod(method.type)}
                          >
                            {method.label}
                          </Dropdown.Item>
                        ))}
                      </Dropdown.Menu>
                    </Dropdown>
                  </div>
                )}

                <p className="valid-until">
                  Valid Until <span>16 August 2028</span>
                </p>
              </div>
            </div>

            <hr />

            <div className="payment-info-wrapper mt-4">
              <div className="d-flex justify-content-between payment-info mt-2">
                <p>Subscription Price</p>
                <span>RM 25 x 1</span>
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
                <div className="d-flex w-100 flex-column payment-dropdown">
                  <Dropdown>
                    <Dropdown.Toggle
                      id="payment-method"
                      className="form-control w-100 payment-type-toggle"
                      aria-label="Payment Method"
                    >
                      {
                        paymentType.find(
                          (method) => method.type === selectedPaymentType,
                        )?.label
                      }
                      <i
                        className="bi bi-chevron-down down-arrow"
                        aria-hidden="true"
                      />
                    </Dropdown.Toggle>
                    <Dropdown.Menu className="w-100">
                      {paymentType.map((method) => (
                        <Dropdown.Item
                          key={method.type}
                          active={method.type === selectedPaymentType}
                          onClick={() => setSelectedPaymentType(method.type)}
                        >
                          {method.label}
                        </Dropdown.Item>
                      ))}
                    </Dropdown.Menu>
                  </Dropdown>
                </div>
              </div>
              <div className="d-flex justify-content-between input-flex mt-2">
                <span className="key-label align-self-start subs-period">
                  Preferred Bank
                </span>
                <div className="d-flex w-100 flex-column">
                  <button
                    type="button"
                    id="preferred-bank"
                    className="form-control preferred-bank-trigger d-flex align-items-center justify-content-end text-start"
                    onClick={() => setShowBankModal(true)}
                    aria-haspopup="dialog"
                    aria-expanded={showBankModal}
                  >
                    <span>
                      {selectedBank ? selectedBank.name : "-- Select Bank --"}
                    </span>
                    <i
                      className="bi bi-chevron-down down-arrow"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="d-flex align-items-start mt-0 mb-3 terms-agreement">
          <input
            type="checkbox"
            id="terms-and-conditions"
            onChange={(e) => setTermsAccepted(e.target.checked)}
          />
          <label
            htmlFor="terms-and-conditions"
            className="ms-2 mb-0 text-start"
          >
            I acknowledge that I have read, understood, and agree to the{" "}
            <a href="#" target="_blank">
              Terms and Conditions
            </a>
            .
          </label>
        </div>
        <div className="text-end py-2">
          <button
            type="button"
            className="btn btn-primary accent-theme submit-payment mb-3 py-2 px-4"
          >
            Proceed Payment
          </button>
        </div>
      </Offcanvas.Body>

      <Modal
        show={showBankModal}
        onHide={handleCloseBankModal}
        centered
        // scroll={false}
        className="bank-picker-modal"
      >
        <Modal.Body>
          <div className="bank-type mb-4 d-flex justify-content-between align-items-center">
            <button
              className={`bank-type-btn ${activeBankType === "personal" ? "active" : ""}`}
              onClick={() => setActiveBankType("personal")}
            >
              Personal
            </button>
            <button
              className={`bank-type-btn ${activeBankType === "business" ? "active" : ""}`}
              onClick={() => setActiveBankType("business")}
            >
              Business
            </button>
          </div>
          <div className="bank-search-field mb-3">
            <input
              type="text"
              className="form-control search-bank"
              placeholder="Search bank name"
              aria-label="Search bank name"
              value={bankSearch}
              onChange={(event) => setBankSearch(event.target.value)}
            />
            {bankSearch && (
              <button
                type="button"
                className="bank-search-clear"
                aria-label="Clear bank search"
                onClick={() => setBankSearch("")}
              >
                <i className="bi bi-x-circle-fill" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="bank-picker-list">
            {filteredBanks.length ? (
              filteredBanks.map((bank) => (
                <button
                  type="button"
                  className={`bank-picker-item ${selectedBank.code === bank.code ? "active" : ""}`}
                  key={bank.code}
                  onClick={() => handleSelectBank(bank)}
                >
                  <img
                    src={bankLogo[bank.icon]}
                    alt={`${bank.name} logo`}
                    className="bank-logo img-fluid"
                  />
                  <span>{bank.name}</span>
                </button>
              ))
            ) : (
              <p className="text-muted text-center mb-0">No banks found</p>
            )}
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default PaymentView;
