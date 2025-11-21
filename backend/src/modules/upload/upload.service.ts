import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as AWS from 'aws-sdk';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UploadService implements OnModuleInit {
  private readonly logger = new Logger(UploadService.name);
  private s3: AWS.S3;
  private bucketName: string;

  constructor(private configService: ConfigService) {
    this.s3 = new AWS.S3({
      endpoint: this.configService.get('S3_ENDPOINT'),
      accessKeyId: this.configService.get('S3_ACCESS_KEY'),
      secretAccessKey: this.configService.get('S3_SECRET_KEY'),
      s3ForcePathStyle: true,
      signatureVersion: 'v4',
    });
    this.bucketName = this.configService.get('S3_BUCKET') || 'marketplacex';
  }

  async onModuleInit() {
    // Ensure bucket exists on module initialization
    await this.ensureBucketExists();
  }

  private async ensureBucketExists(): Promise<void> {
    try {
      const exists = await this.s3.headBucket({ Bucket: this.bucketName }).promise().then(
        () => true,
        () => false,
      );

      if (!exists) {
        this.logger.log(`Creating bucket: ${this.bucketName}`);
        await this.s3
          .createBucket({
            Bucket: this.bucketName,
          })
          .promise();
        this.logger.log(`Bucket ${this.bucketName} created successfully`);
      } else {
        this.logger.log(`Bucket ${this.bucketName} already exists`);
      }

      // Set bucket policy for public read access
      await this.setBucketPublicPolicy();
      
      // Set CORS policy
      await this.setBucketCorsPolicy();
    } catch (error) {
      this.logger.error(`Failed to ensure bucket exists: ${error.message}`, error.stack);
      // Don't throw - allow service to continue even if bucket creation fails
      // The upload will fail with a clear error message if bucket doesn't exist
    }
  }

  private async setBucketPublicPolicy(): Promise<void> {
    try {
      const publicPolicy = {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: { AWS: ['*'] },
            Action: ['s3:GetObject'],
            Resource: [`arn:aws:s3:::${this.bucketName}/*`],
          },
        ],
      };

      await this.s3
        .putBucketPolicy({
          Bucket: this.bucketName,
          Policy: JSON.stringify(publicPolicy),
        })
        .promise();
      this.logger.log(`Bucket ${this.bucketName} public policy set successfully`);
    } catch (error) {
      this.logger.warn(`Failed to set bucket public policy: ${error.message}`);
      // Don't throw - continue even if policy setting fails
    }
  }

  private async setBucketCorsPolicy(): Promise<void> {
    try {
      const corsConfig = {
        CORSRules: [
          {
            AllowedHeaders: ['*'],
            AllowedMethods: ['GET', 'HEAD', 'PUT', 'POST', 'DELETE'],
            AllowedOrigins: ['*'],
            ExposeHeaders: ['ETag'],
            MaxAgeSeconds: 3000,
          },
        ],
      };

      await this.s3
        .putBucketCors({
          Bucket: this.bucketName,
          CORSConfiguration: corsConfig,
        })
        .promise();
      this.logger.log(`Bucket ${this.bucketName} CORS policy set successfully`);
    } catch (error) {
      this.logger.warn(`Failed to set bucket CORS policy: ${error.message}`);
      // Don't throw - continue even if CORS setting fails
    }
  }

  async uploadFile(file: Express.Multer.File, folder: string = 'uploads'): Promise<string> {
    // Ensure bucket exists before upload
    await this.ensureBucketExists();

    const fileName = `${folder}/${uuidv4()}-${file.originalname}`;
    
    const params: AWS.S3.PutObjectRequest = {
      Bucket: this.bucketName,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype,
      // Note: ACL is deprecated in newer MinIO versions, use bucket policy instead
    };

    try {
      const result = await this.s3.upload(params).promise();
      this.logger.log(`File uploaded successfully: ${result.Location}`);
      return result.Location;
    } catch (error) {
      this.logger.error(`Failed to upload file: ${error.message}`, error.stack);
      throw error;
    }
  }

  async uploadMultipleFiles(
    files: Express.Multer.File[],
    folder: string = 'uploads',
  ): Promise<string[]> {
    const uploadPromises = files.map((file) => this.uploadFile(file, folder));
    return Promise.all(uploadPromises);
  }

  async deleteFile(fileUrl: string): Promise<void> {
    try {
      // Extract key from URL
      // URL format: http://localhost:9000/bucket-name/folder/filename
      const urlParts = fileUrl.split('/');
      const key = urlParts.slice(-2).join('/'); // Get last 2 parts (folder/filename)
      
      const params: AWS.S3.DeleteObjectRequest = {
        Bucket: this.bucketName,
        Key: key,
      };
      
      await this.s3.deleteObject(params).promise();
      this.logger.log(`File deleted successfully: ${key}`);
    } catch (error) {
      this.logger.error(`Failed to delete file: ${error.message}`, error.stack);
      throw error;
    }
  }
}

