import random
import time
import json

# Stadium coordinates (MetLife Stadium)
STADIUM_BOUNDS = {
    'lat_min': 40.8110,
    'lat_max': 40.8160,
    'lng_min': -74.0770,
    'lng_max': -74.0720
}

def generate_point():
    return {
        'lat': random.uniform(STADIUM_BOUNDS['lat_min'], STADIUM_BOUNDS['lat_max']),
        'lng': random.uniform(STADIUM_BOUNDS['lng_min'], STADIUM_BOUNDS['lng_max']),
        'weight': random.randint(10, 100)
    }

def main():
    print("Generating synthetic crowd density data...")
    while True:
        data = [generate_point() for _ in range(10)]
        print(f"Generated {len(data)} points: {json.dumps(data)}")
        # In a real scenario, this would push to Firestore
        time.sleep(5)

if __name__ == "__main__":
    main()
