import { faker } from '@faker-js/faker';
import { v4 as uuidv4 } from 'uuid';
import { MockDataConfig, SchemaField, SchemaFieldType } from '../types/config.types';

export class DataGenerator {
  private sequenceCounters: Map<string, number> = new Map();

  generateFromSchema(schema: SchemaField, mockConfig?: MockDataConfig): any {
    const result: any = {};

    for (const [key, fieldType] of Object.entries(schema)) {
      result[key] = this.generateFieldValue(key, fieldType, mockConfig?.[key]);
    }

    return result;
  }

  private generateFieldValue(fieldName: string, fieldType: SchemaFieldType | SchemaField, mockConfig?: any): any {
    if (mockConfig && typeof mockConfig !== 'object') {
      return mockConfig;
    }

    if (mockConfig?.type === 'fixed') {
      return mockConfig.value;
    }

    if (mockConfig?.type === 'sequence') {
      return this.generateSequence(fieldName, mockConfig);
    }

    if (mockConfig?.values) {
      return this.randomFromArray(mockConfig.values);
    }

    if (typeof fieldType === 'object' && !Array.isArray(fieldType)) {
      if ('type' in fieldType) {
        const typeConfig = fieldType as { type: string; enum?: any[]; min?: number; max?: number };
        
        if (typeConfig.enum) {
          return this.randomFromArray(typeConfig.enum);
        }

        if (typeConfig.type === 'number') {
          return this.randomNumber(
            mockConfig?.min ?? typeConfig.min ?? 0,
            mockConfig?.max ?? typeConfig.max ?? 1000000
          );
        }

        return this.generateByType(typeConfig.type as string, mockConfig);
      }
      
      return this.generateFromSchema(fieldType as SchemaField, mockConfig);
    }

    return this.generateByType(fieldType as string, mockConfig);
  }

  private generateByType(type: string, config?: any): any {
    switch (type) {
      case 'string':
        return faker.lorem.words(3);
      case 'number':
        return this.randomNumber(config?.min ?? 0, config?.max ?? 1000000);
      case 'boolean':
        return faker.datatype.boolean();
      case 'date':
        return faker.date.recent().toISOString();
      case 'email':
        return faker.internet.email();
      case 'uuid':
        return uuidv4();
      case 'phone':
        return faker.phone.number();
      case 'accountNumber':
        return this.generateAccountNumber();
      case 'ifsc':
        return this.generateIFSC();
      case 'amount':
        return this.randomAmount(config?.min ?? 100, config?.max ?? 100000);
      case 'currency':
        return config?.value || 'INR';
      case 'array':
        return this.generateArray(config);
      default:
        return faker.lorem.word();
    }
  }

  private generateAccountNumber(): string {
    return faker.number.int({ min: 1000000000, max: 9999999999 }).toString();
  }

  private generateIFSC(): string {
    const bankCode = faker.string.alphanumeric(4).toUpperCase();
    const branchCode = faker.number.int({ min: 100000, max: 999999 });
    return `${bankCode}0${branchCode}`;
  }

  private randomNumber(min: number, max: number): number {
    return faker.number.int({ min, max });
  }

  private randomAmount(min: number, max: number): number {
    return parseFloat((Math.random() * (max - min) + min).toFixed(2));
  }

  private randomFromArray(array: any[]): any {
    return array[Math.floor(Math.random() * array.length)];
  }

  private generateSequence(fieldName: string, config: any): any {
    const current = this.sequenceCounters.get(fieldName) || config.start || 1;
    this.sequenceCounters.set(fieldName, current + (config.increment || 1));
    return config.prefix ? `${config.prefix}${current}` : current;
  }

  private generateArray(config: any): any[] {
    const length = config?.length || faker.number.int({ min: 1, max: 5 });
    const result = [];
    
    for (let i = 0; i < length; i++) {
      if (config?.itemSchema) {
        result.push(this.generateFromSchema(config.itemSchema));
      } else {
        result.push(faker.lorem.word());
      }
    }
    
    return result;
  }

  generateTransactionId(): string {
    return `TXN${Date.now()}${faker.number.int({ min: 1000, max: 9999 })}`;
  }

  generateCustomerName(): string {
    return faker.person.fullName();
  }

  generateAddress(): string {
    return faker.location.streetAddress();
  }
}

export const dataGenerator = new DataGenerator();
