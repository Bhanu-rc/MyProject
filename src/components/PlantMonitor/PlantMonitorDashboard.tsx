import { useEffect, useState } from 'react';
import { Plus, Droplets, Thermometer, Sun, Calendar, Edit, Trash2, Image } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import PlantForm from './PlantForm';
import CropImageAnalysis from '../CropMonitoring/CropImageAnalysis';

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
  created_at: string;
}

interface PlantMonitorDashboardProps {
  userId: string;
}

export default function PlantMonitorDashboard({ userId }: PlantMonitorDashboardProps) {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPlant, setEditingPlant] = useState<Plant | null>(null);
  const [showImageAnalysis, setShowImageAnalysis] = useState(false);

  useEffect(() => {
    loadPlants();
  }, [userId]);

  const loadPlants = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('plant_monitoring')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPlants(data || []);
    } catch (error) {
      console.error('Error loading plants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (plantId: string) => {
    if (!confirm('Are you sure you want to delete this plant?')) return;

    try {
      const { error } = await supabase
        .from('plant_monitoring')
        .delete()
        .eq('id', plantId);

      if (error) throw error;
      loadPlants();
    } catch (error) {
      console.error('Error deleting plant:', error);
      alert('Failed to delete plant');
    }
  };

  const getMoistureColor = (level: number | null) => {
    if (!level) return 'bg-gray-200';
    if (level < 30) return 'bg-red-500';
    if (level < 60) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getLightIcon = (level: string | null) => {
    if (level === 'high') return '☀️';
    if (level === 'medium') return '⛅';
    return '🌙';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Plant Monitoring</h2>
          <p className="text-gray-600">Track and monitor your plants' health</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowImageAnalysis(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Image className="w-5 h-5" />
            Analyze Image
          </button>
          <button
            onClick={() => {
              setEditingPlant(null);
              setShowForm(true);
            }}
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Plant
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading plants...</div>
      ) : plants.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="text-6xl mb-4">🌱</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No Plants Yet</h3>
          <p className="text-gray-600 mb-6">Start monitoring your plants by adding them here</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Your First Plant
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plants.map((plant) => (
            <div key={plant.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
              <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 text-white">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-xl font-bold">{plant.plant_name}</h3>
                    <p className="text-green-100 text-sm">{plant.plant_type}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingPlant(plant);
                        setShowForm(true);
                      }}
                      className="p-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(plant.id)}
                      className="p-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {plant.location && (
                  <p className="text-green-100 text-sm">📍 {plant.location}</p>
                )}
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Droplets className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">Soil Moisture</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getMoistureColor(plant.moisture_level)}`}
                          style={{ width: `${plant.moisture_level || 0}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-gray-800">
                        {plant.moisture_level || 0}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-50 rounded-lg">
                    <Thermometer className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Temperature</p>
                    <p className="font-semibold text-gray-800">
                      {plant.temperature ? `${plant.temperature}°C` : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-50 rounded-lg">
                    <Sun className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Light Level</p>
                    <p className="font-semibold text-gray-800 flex items-center gap-1">
                      <span>{getLightIcon(plant.light_level)}</span>
                      {plant.light_level ? plant.light_level.charAt(0).toUpperCase() + plant.light_level.slice(1) : 'N/A'}
                    </p>
                  </div>
                </div>

                {plant.last_watered && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-50 rounded-lg">
                      <Calendar className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Last Watered</p>
                      <p className="font-semibold text-gray-800">
                        {new Date(plant.last_watered).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}

                {plant.notes && (
                  <div className="pt-4 border-t">
                    <p className="text-sm text-gray-600 mb-1">Notes</p>
                    <p className="text-sm text-gray-800">{plant.notes}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <PlantForm
          userId={userId}
          plant={editingPlant}
          onClose={() => {
            setShowForm(false);
            setEditingPlant(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setEditingPlant(null);
            loadPlants();
          }}
        />
      )}

      {showImageAnalysis && (
        <CropImageAnalysis
          userId={userId}
          onClose={() => setShowImageAnalysis(false)}
          onSuccess={() => {
            setShowImageAnalysis(false);
            loadPlants();
          }}
        />
      )}
    </div>
  );
}
