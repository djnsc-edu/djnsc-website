import defaultLogo from '../assets/brand/doseong-logo.png'
export default function BrandMark({ logo = defaultLogo, showName = true }) {
  return <span className="brand-mark"><img src={logo} width="400" height="225" alt="" />{showName && <strong>도성학원</strong>}</span>
}
