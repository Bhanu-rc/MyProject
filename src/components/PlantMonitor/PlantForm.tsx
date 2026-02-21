import { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Plant {
  id: string;
  plant_name: string;
  plant_type: string;
  location: string | null;
  moisture_level: number | null;
  temperature: number | null;
  light_level: 'low' | 'medium' | 'high' | null;
  last_watered: string | null;
  notes: string | null;
}

interface PlantFormProps {
  userId: string;
  plant: Plant | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PlantForm({ userId, plant, onClose, onSuccess }: PlantFormProps) {
  const [formData, setFormData] = useState({
    plant_name: plant?.plant_name || '',
    plant_type: plant?.plant_type || '',
    location: plant?.location || '',
    moisture_level: plant?.moisture_level?.toString() || '',
    temperature: plant?.temperature?.toString() || '',
    light_level: plant?.light_level || '',
    last_watered: plant?.last_watered ? new Date(plant.last_watered).toISOString().split('T')[0] : '',
    notes: plant?.notes || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        user_id: userId,
        plant_name: formData.plant_name,
        plant_type: formData.plant_type,
        location: formData.location || null,
        moisture_level: formData.moisture_level ? parseInt(formData.moisture_level) : null,
        temperature: formData.temperature ? parseFloat(formData.temperature) : null,
        light_level: formData.light_level || null,
        last_watered: formData.last_watered || null,
        notes: formData.notes || null,
        updated_at: new Date().toISOString(),
      };

      if (plant) {
        const { error } = await supabase
          .from('plant_monitoring')
          .update(data)
          .eq('id', plant.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('plant_monitoring')
          .insert(data);

        if (error) throw error;
      }

      onSuccess();
    } catch (error) {
      console.error('Error saving plant:', error);
      alert('Failed to save plant');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full my-8">
        <div className="p-6 border-b flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">
            {plant ? 'Edit Plant' : 'Add New Plant'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Plant Name *
              </label>
              <input
                type="text"
                value={formData.plant_name}
                onChange={(e) => setFormData({ ...formData, plant_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., My Tomato Plant"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Plant Type *
              </label>
              <input
                type="text"
                value={formData.plant_type}
                onChange={(e) => setFormData({ ...formData, plant_type: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., Tomato, Rose, Basil"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="e.g., Backyard, Living Room, Balcony"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Moisture Level (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.moisture_level}
                onChange={(e) => setFormData({ ...formData, moisture_level: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="0-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Temperature (°C)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.temperature}
                onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., 25.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Light Level
              </label>
              <select
                value={formData.light_level}
                onChange={(e) => setFormData({ ...formData, light_level: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Select...</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Last Watered
            </label>
            <input
              type="date"
              value={formData.last_watered}
              onChange={(e) => setFormData({ ...formData, last_watered: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              rows={3}
              placeholder="Add any notes about your plant..."
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : plant ? 'Update Plant' : 'Add Plant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
