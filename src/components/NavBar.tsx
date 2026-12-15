import { navLinks } from "../contants";
const NavBar = () => {
  return (
    <header>
      <nav>
        <img src="/logo.svg" alt="Logo" />

        <ul>
          {navLinks.map((label) => (
            <li key={label}>
              <a href={`#${label.toLowerCase()}`}>{label}</a>
            </li>
          ))}
        </ul>

        <div className="flex-center gap-3">
          <button aria-label="Search">
            <img src="/search.svg" alt="" />
          </button>
          <button aria-label="Cart">
            <img src="/cart.svg" alt="" />
          </button>
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
