import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Order } from 'src/domain/order.entity';

@Injectable()
export class GeolocationService {
  private readonly googleApiUrl =
    'https://maps.googleapis.com/maps/api/distancematrix/json';

  constructor(private readonly httpService: HttpService) {}

  async calculateDistance(
    sources: string[], // Array of coordinates, e.g., ['9.03,38.74', '9.04,38.75']
    destinations: string[], // Array of coordinates, e.g., ['9.02,38.74', '9.05,38.76']
    apiKey: string, // Google Maps API key
  ): Promise<number[]> {
    try {
      // Format sources and destinations as required by the API
      const origins = sources.join('|');
      const dests = destinations.join('|');

      // Make the API request
      const response = await firstValueFrom(
        this.httpService.get(this.googleApiUrl, {
          params: {
            origins,
            destinations: dests,
            mode: 'driving',
            key: apiKey,
          },
        }),
      );

      // Return the data from the API response
      const distances = [];

      response.data.rows.forEach((row) => {
        distances.push(parseFloat(row.elements[0].distance.text));
      });

      return distances;
    } catch (error) {
      throw new Error(`Error fetching distances: ${error.message}`);
    }
  }

  async calculateTotalAmount(order: Order): Promise<number> {
    let totalAmount = order.totalAmount;
    const deliveryAddress = [order.address];
    const sourceAddress = [];
    const sourceQuantity = [];

    order.items.forEach((item) => {
      // Push delivery address
      const address = item.menuItem.restaurant.location;
      sourceAddress.push(address);

      // Increment source quantity
      if (!sourceQuantity[address]) {
        sourceQuantity[address] = 0;
      }

      sourceQuantity[address] += item.quantity;
    });

    const sources = Array.from(new Set(sourceAddress));
    const destinations = Array.from(new Set(deliveryAddress));

    // Calculate distance between source and destination
    let distance = 0;
    try {
      const distances = await this.calculateDistance(
        sources,
        destinations,
        process.env.GOOGLE_MAPS_API_KEY,
      );

      distances.forEach((d, i) => {
        console.log('Distance', d);
        distance += d * sourceQuantity[sources[i]];
      });
    } catch (error) {
      console.error(error);
    }

    const perKmFee = 15;
    console.log('Total distance', distance);
    const distanceFee = Math.ceil(distance / 1000) * perKmFee;

    return totalAmount + distanceFee;
  }
}
