import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateOrganizationDto } from '../dto/create-organization.dto';
import { UpdateOrganizationDto } from '../dto/update-organization.dto';
import { OrganizationsRepository } from '../organizations.repository';
import { ConfigService } from '@nestjs/config';
import {
  Postadress,
  VerifiedOrganizationData,
} from '../interfaces/verifed_org_data';
import { ORG_STATUS } from '../../../common/enum/enums';

@Injectable()
export class BolagVerketService {
  constructor(private readonly configService: ConfigService) {}

  get_base64_hash() {
    const client_id = this.configService.get<string>('PORTAL_CLIENT_ID');
    const client_secret = this.configService.get<string>(
      'PORTAL_CLIENT_SECRET',
    );
    const hash = Buffer.from(`${client_id}:${client_secret}`).toString(
      'base64',
    );
    return hash;
  }

  async get_access_token() {
    const hash = this.get_base64_hash();
    const portal_api_url = this.configService.get<string>('PORTAL_API_URL');
    try {
      const params = new URLSearchParams();
      params.append('grant_type', 'client_credentials');
      params.append('scope', 'vardefulla-datamangder:read');
      const res = await fetch(`${portal_api_url}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${hash}`,
        },
        body: params.toString(),
      });
      const data = await res.json();
      const token = data.access_token;
      if (!token) {
        throw new ConflictException(
          'Failed to get access token from Bolagverket',
        );
      }
      return token;
    } catch (error) {
      throw new ConflictException(
        'Failed to get access token from Bolagverket',
      );
    }
  }

  async verify_org_number(org_number: string) {
    const token = await this.get_access_token();
    const org_api_url = this.configService.get<string>('ORGANIZATION_API_URL');
    const res = await fetch(`${org_api_url} `, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ identitetsbeteckning: org_number }),
    });
    const data = await res.json();
    if (data.status && data.status !== 200) {
      throw new BadRequestException(
        data.detail || 'Failed to verify organization number with Bolagverket',
      );
    }
    console.log('organizations', data);
    const org = data.organisationer || [];
    if (!org) {
      throw new NotFoundException(
        'Organization number not found in Bolagverket',
      );
    }

    const org_info = org[0] || ({} as VerifiedOrganizationData);
    return this.format_org_info(org_info);
  }

  format_org_info(org_info: VerifiedOrganizationData) {
    const company =
      org_info.organisationsnamn.organisationsnamnLista[0] || null;
    const address_str = this.get_address(
      org_info.postadressOrganisation.postadress,
    );
    return {
      status:
        org_info.avregistreradOrganisation === null
          ? ORG_STATUS.INACTIVE
          : ORG_STATUS.ACTIVE,
      name: company?.namn || '',
      registered_date: company?.registreringsdatum || '',
      org_number: org_info.organisationsidentitet.identitetsbeteckning,
      address: address_str || '',
      sni_codes: org_info.naringsgrenOrganisation.sni.map((sni) => ({
        code: sni.kod,
        name: sni.klartext,
      })),
    };
  }
  get_address(address: Postadress | null) {
    if (!address) return null;
    return {
      postal_address: address?.coAdress || '',
      postal_code: address?.postnummer || '',
      city: address?.postort || '',
      country: address?.land || 'Sweden',
    };
  }
}
