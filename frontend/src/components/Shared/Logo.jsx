import { useNavigate } from "react-router-dom";

const Logo = () => {
  const navigate = useNavigate();

  return (
    <div className="logo mr-auto cursor-pointer" onClick={() => navigate("/")}>
      <h1 className="text-3xl font-bold bg-gradient-to-r from-[#C97CF8] to-[#A45DE6] bg-clip-text text-transparent hover:scale-105 transition-transform">
        Hack & Hired
      </h1>
    </div>
  );
};

export default Logo;
