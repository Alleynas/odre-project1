// src/Pages/Discounts.jsx (Updated)
import React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { API } from '../api/internal';

const Discounts = () => {
    const { register, handleSubmit, watch } = useForm();
    const selectedCountry = watch('country');

    const onSubmit = async (data) => {
        try {
            const res = await API.post('/discount/admin/create', data);
            toast.success(`Eid Sale created! ${data.percentage}% off in ${data.country === 'ALL' ? 'both countries' : data.country}`);
        } catch (err) {
            toast.error('Failed to create sale');
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm">
            <h1 className="text-2xl font-bold mb-6">Eid Sale Wizard</h1>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                    <label className="block font-medium">Sale Name</label>
                    <input {...register("name")} placeholder="Eid Mubarak Sale 2025" className="form-input mt-1" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label>Discount %</label>
                        <input type="number" {...register("percentage", { valueAsNumber: true })} placeholder="15" className="form-input mt-1" />
                    </div>
                    <div>
                        <label>Country</label>
                        <select {...register("country")} className="form-input mt-1">
                            <option value="SA">Saudi Arabia</option>
                            <option value="PK">Pakistan</option>
                            <option value="ALL">Both</option>
                        </select>
                    </div>
                    <div>
                        <label>Category (Optional)</label>
                        <input {...register("category")} placeholder="Perfumes" className="form-input mt-1" />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label>Start Date</label>
                        <input type="date" {...register("startDate")} className="form-input mt-1" />
                    </div>
                    <div>
                        <label>End Date</label>
                        <input type="date" {...register("endDate")} className="form-input mt-1" />
                    </div>
                </div>

                <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700">
                    Create Eid Sale
                </button>
            </form>

            {/* Preview */}
            {selectedCountry && (
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="font-semibold">Preview:</p>
                    <p>Eid Sale! {watch('percentage') || 0}% off {watch('category') || 'selected items'} in {selectedCountry === 'ALL' ? 'Pakistan & Saudi Arabia' : selectedCountry === 'SA' ? 'Saudi Arabia' : 'Pakistan'}</p>
                </div>
            )}
        </div>
    );
};

export default Discounts;