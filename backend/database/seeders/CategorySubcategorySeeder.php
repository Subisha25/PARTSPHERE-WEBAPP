<?php

namespace Database\Seeders;

use App\Models\PartCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySubcategorySeeder extends Seeder
{
    public function run(): void
    {
        $tree = [
            'Vehicles' => [
                'Car Spare Parts', 'Bike & Scooter Parts', 'Commercial Vehicle Parts', 'Engine Components',
                'Braking System', 'Electrical & Ignition', 'Suspension & Steering', 'Filters & Belts',
            ],
            'Home Appliances' => [
                'Air Conditioner (AC)', 'Refrigerator', 'Washing Machine', 'Microwave & Oven',
                'Water Purifier (RO)', 'Geyser & Water Heater', 'Mixer & Kitchen Appliances', 'Ceiling & Exhaust Fans',
            ],
            'Electronics' => [
                'PCB & Control Boards', 'Power Supply & Adapters', 'Sensors & Thermostats',
                'Displays & Panels', 'Motors & Actuators', 'Connectors & Wiring',
            ],
            'Industrial Equipment' => [
                'Bearings & Seals', 'Hydraulic & Pneumatic Parts', 'Compressors & Pumps',
                'Conveyor & Drive Belts', 'Valves & Gauges', 'PLC & Automation Parts',
            ],
            'Electrical Items' => [
                'Switches & Sockets', 'MCB & Circuit Breakers', 'Cables & Wires',
                'Capacitors & Relays', 'Transformers & Stabilizers', 'LED Drivers & Lighting',
            ],
            'Plumbing' => [
                'Pipes & Fittings', 'Taps & Faucets', 'Ball Valves & Check Valves',
                'Submersible & Pressure Pumps', 'Drainage & Seals', 'Bath & Sanitary Parts',
            ],
            'Power Tools & Machinery' => [
                'Drill & Grinder Parts', 'Armatures & Carbon Brushes', 'Blades & Bits',
                'Generator Parts', 'Welding Accessories',
            ],
        ];

        foreach ($tree as $parentName => $children) {
            $parent = PartCategory::withTrashed()->where('name', $parentName)->first();
            if (! $parent) {
                $parent = PartCategory::query()->create([
                    'parent_id' => null,
                    'name' => $parentName,
                    'slug' => Str::slug($parentName),
                    'default_gst_rate' => 0.00,
                    'is_active' => true,
                ]);
            } elseif ($parent->trashed()) {
                $parent->restore();
            }

            foreach ($children as $childName) {
                $existing = PartCategory::withTrashed()->where('name', $childName)->first();
                if (! $existing) {
                    PartCategory::query()->create([
                        'parent_id' => $parent->id,
                        'name' => $childName,
                        'slug' => Str::slug("{$parentName}-{$childName}"),
                        'default_gst_rate' => 0.00,
                        'is_active' => true,
                    ]);
                } else {
                    if ($existing->trashed()) {
                        $existing->restore();
                    }
                    if ($existing->parent_id === null && $existing->id !== $parent->id) {
                        $existing->forceFill(['parent_id' => $parent->id])->save();
                    }
                }
            }
        }
    }
}
