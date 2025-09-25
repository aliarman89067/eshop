import Image from "next/image";

const GoogleButton = () => {
  return (
    <div className="flex items-center justify-center">
      <button className="py-2 px-4 bg-gray-200 rounded-lg flex items-center gap-2 hover:bg-gray-300 transition-all duration-200 ease-in-out active:scale-[95%]">
        <Image
          src="/google.svg"
          alt="Google Svg"
          width={25}
          height={25}
          className="object-contain"
        />
        <span className="text-black text-base">Sign in with Google</span>
      </button>
    </div>
  );
};

export default GoogleButton;
