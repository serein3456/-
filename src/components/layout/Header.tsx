function Header({ compact = false }: { compact?: boolean }) {
  return (
    <header className={`w-full bg-white border-b border-gray-200 ${compact ? 'px-4 py-2' : 'px-6 py-3'}`}>
      <h1 className={`${compact ? 'text-sm' : 'text-lg'} font-semibold text-gray-800 text-center`}>
        H5动画课件：三重积分换序演示
      </h1>
    </header>
  );
}

export default Header;
