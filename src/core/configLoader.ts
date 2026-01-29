import fs from 'fs';
import path from 'path';
import YAML from 'yaml';
import { BankConfig } from '../types/config.types';
import { logger } from '../utils/logger';

export class ConfigLoader {
  private configDir: string;
  private configs: Map<string, BankConfig> = new Map();

  constructor(configDir: string = './configs/banks') {
    this.configDir = configDir;
  }

  loadAllConfigs(): Map<string, BankConfig> {
    logger.info(`Loading bank configurations from ${this.configDir}`);
    
    if (!fs.existsSync(this.configDir)) {
      logger.warn(`Config directory ${this.configDir} does not exist. Creating it...`);
      fs.mkdirSync(this.configDir, { recursive: true });
      return this.configs;
    }

    const files = fs.readdirSync(this.configDir);
    
    for (const file of files) {
      if (file.endsWith('.yaml') || file.endsWith('.yml')) {
        try {
          const config = this.loadConfig(file);
          this.configs.set(config.bank.code, config);
          logger.info(`Loaded config for ${config.bank.name} (${config.bank.code})`);
        } catch (error) {
          logger.error(`Failed to load config ${file}:`, error);
        }
      }
    }

    logger.info(`Loaded ${this.configs.size} bank configuration(s)`);
    return this.configs;
  }

  loadConfig(filename: string): BankConfig {
    const filePath = path.join(this.configDir, filename);
    const fileContent = fs.readFileSync(filePath, 'utf8');
    
    if (filename.endsWith('.json')) {
      return JSON.parse(fileContent) as BankConfig;
    } else {
      return YAML.parse(fileContent) as BankConfig;
    }
  }

  getConfig(bankCode: string): BankConfig | undefined {
    return this.configs.get(bankCode);
  }

  getAllConfigs(): BankConfig[] {
    return Array.from(this.configs.values());
  }

  reloadConfigs(): void {
    this.configs.clear();
    this.loadAllConfigs();
  }
}

export const configLoader = new ConfigLoader(process.env.CONFIG_DIR);
