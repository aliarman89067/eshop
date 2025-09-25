import { useMutation } from "@tanstack/react-query";
import { categories } from "apps/seller-ui/src/utils/categories";
import axios from "axios";
import { Dispatch, SetStateAction } from "react";
import { useForm } from "react-hook-form";

interface Props {
  sellerId: string;
  setActiveStep: Dispatch<SetStateAction<number>>;
}

const CreateShop = ({ sellerId, setActiveStep }: Props) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const shopCreateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URI}/api/create-shop`,
        data
      );
      return response.data;
    },
    onSuccess: () => {
      setActiveStep(3);
    },
  });

  const onSubmit = async (data: any) => {
    const shopData = { ...data, sellerId };
    shopCreateMutation.mutate(shopData);
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <h3 className="text-3xl font-semibold text-center mb-2">
          Setup new shop
        </h3>
        <label className="block text-gray-700 mb-1">Name *</label>
        <input
          type="text"
          placeholder="Shop name"
          className="w-full py-2 px-4 border border-gray-300 outline-0 rounded-sm mb-1"
          {...register("name", {
            required: "Name is required",
          })}
        />
        {errors.name && (
          <p className="text-red-500 text-sm">{String(errors.name.message)}</p>
        )}
        <label className="block text-gray-700 mb-1">
          Bio (Max 100 words) *
        </label>
        <input
          type="text"
          placeholder="Shop bio"
          className="w-full py-2 px-4 border border-gray-300 outline-0 rounded-sm mb-1"
          {...register("bio", {
            required: "Bio is required",
            maxLength: {
              value: 100,
              message: "Bio can't exceed more than 100 words",
            },
            // validate: (value) =>
            //   countWords(value) <= 100 || "Bio can't exceed 100 words",
          })}
        />
        {errors.bio && (
          <p className="text-red-500 text-sm">{String(errors.bio.message)}</p>
        )}
        <label className="block text-gray-700 mb-1">Address *</label>
        <input
          type="text"
          placeholder="Shop address"
          className="w-full py-2 px-4 border border-gray-300 outline-0 rounded-sm mb-1"
          {...register("address", {
            required: "Shop address is required",
          })}
        />
        {errors.address && (
          <p className="text-red-500 text-sm">
            {String(errors.address.message)}
          </p>
        )}
        <label className="block text-gray-700 mb-1">Opening Hours *</label>
        <input
          type="text"
          placeholder="e.g., Mon-Fri 9AM - 6PM"
          className="w-full py-2 px-4 border border-gray-300 outline-0 rounded-sm mb-1"
          {...register("opening_hours", {
            required: "Opening hours is required",
          })}
        />
        {errors.opening_hours && (
          <p className="text-red-500 text-sm">
            {String(errors.opening_hours.message)}
          </p>
        )}
        <label className="block text-gray-700 mb-1">Wesbite</label>
        <input
          type="url"
          placeholder="https://yourwebsite.com"
          className="w-full py-2 px-4 border border-gray-300 outline-0 rounded-sm mb-1"
          {...register("website", {
            pattern: {
              value:
                /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
              message: "Enter a valid URL",
            },
          })}
        />
        {errors.website && (
          <p className="text-red-500 text-sm">
            {String(errors.website.message)}
          </p>
        )}
        <label className="block text-gray-700 mb-1">Category *</label>
        <select
          className="w-full py-2 px-4 border border-gray-300 outline-0 rounded-sm mb-1"
          {...register("category", {
            required: "Category is required",
          })}
        >
          <option value="">Select your category</option>
          {categories.map((category) => (
            <option value={category.value}>{category.label}</option>
          ))}
        </select>
        {errors.category && (
          <p className="text-red-500 text-sm">
            {String(errors.category.message)}
          </p>
        )}
        <button
          type="submit"
          className="w-full text-lg bg-blue-600 text-white py-2 rounded-lg mt-4"
        >
          Create
        </button>
      </form>
    </div>
  );
};
export default CreateShop;
