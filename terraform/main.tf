# Data source to get current AWS account ID
data "aws_caller_identity" "current" {}

locals {
  aliases = var.use_custom_domain && var.root_domain != "" ? [
    var.root_domain,
    "www.${var.root_domain}"
  ] : []

  name_prefix = "${var.project_name}-${var.environment}"

  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# DynamoDB tables for non-relational content storage
resource "aws_dynamodb_table" "places" {
  name           = "${local.name_prefix}-places"
  billing_mode   = var.dynamodb_billing_mode
  hash_key       = "id"
  stream_enabled = false
  tags           = local.common_tags

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "status"
    type = "S"
  }

  attribute {
    name = "sort_key"
    type = "S"
  }

  global_secondary_index {
    name            = "ActiveOrderedIndex"
    hash_key        = "status"
    range_key       = "sort_key"
    projection_type = "ALL"
  }
}

resource "aws_dynamodb_table" "groomers" {
  name           = "${local.name_prefix}-groomers"
  billing_mode   = var.dynamodb_billing_mode
  hash_key       = "id"
  stream_enabled = false
  tags           = local.common_tags

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "status"
    type = "S"
  }

  attribute {
    name = "sort_key"
    type = "S"
  }

  global_secondary_index {
    name            = "ActiveOrderedIndex"
    hash_key        = "status"
    range_key       = "sort_key"
    projection_type = "ALL"
  }
}

resource "aws_dynamodb_table" "services" {
  name           = "${local.name_prefix}-services"
  billing_mode   = var.dynamodb_billing_mode
  hash_key       = "id"
  stream_enabled = false
  tags           = local.common_tags

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "status"
    type = "S"
  }

  attribute {
    name = "sort_key"
    type = "S"
  }

  global_secondary_index {
    name            = "ActiveOrderedIndex"
    hash_key        = "status"
    range_key       = "sort_key"
    projection_type = "ALL"
  }
}

resource "aws_dynamodb_table" "gallery_photos" {
  name           = "${local.name_prefix}-gallery-photos"
  billing_mode   = var.dynamodb_billing_mode
  hash_key       = "id"
  stream_enabled = false
  tags           = local.common_tags

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "status"
    type = "S"
  }

  attribute {
    name = "sort_key"
    type = "S"
  }

  global_secondary_index {
    name            = "ActiveOrderedIndex"
    hash_key        = "status"
    range_key       = "sort_key"
    projection_type = "ALL"
  }
}

resource "aws_dynamodb_table" "certificates" {
  name           = "${local.name_prefix}-certificates"
  billing_mode   = var.dynamodb_billing_mode
  hash_key       = "id"
  stream_enabled = false
  tags           = local.common_tags

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "status"
    type = "S"
  }

  attribute {
    name = "sort_key"
    type = "S"
  }

  global_secondary_index {
    name            = "ActiveOrderedIndex"
    hash_key        = "status"
    range_key       = "sort_key"
    projection_type = "ALL"
  }
}

resource "aws_dynamodb_table" "grooming_intro" {
  name         = "${local.name_prefix}-grooming-introduction"
  billing_mode = var.dynamodb_billing_mode
  hash_key     = "id"
  tags         = local.common_tags

  attribute {
    name = "id"
    type = "S"
  }
}

# S3 bucket for conversation memory
resource "aws_s3_bucket" "memory" {
  bucket = "${local.name_prefix}-memory-${data.aws_caller_identity.current.account_id}"
  tags   = local.common_tags
}

resource "aws_s3_bucket_public_access_block" "memory" {
  bucket = aws_s3_bucket.memory.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "memory" {
  bucket = aws_s3_bucket.memory.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

# S3 bucket for frontend static website
resource "aws_s3_bucket" "frontend" {
  bucket = "${local.name_prefix}-frontend-${data.aws_caller_identity.current.account_id}"
  tags   = local.common_tags
}

resource "aws_s3_bucket_public_access_block" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_website_configuration" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "404.html"
  }
}

resource "aws_s3_bucket_policy" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "PublicReadGetObject"
        Effect    = "Allow"
        Principal = "*"
        Action    = "s3:GetObject"
        Resource  = "${aws_s3_bucket.frontend.arn}/*"
      },
    ]
  })

  depends_on = [aws_s3_bucket_public_access_block.frontend]
}

# IAM role for Lambda
resource "aws_iam_role" "lambda_role" {
  name = "${local.name_prefix}-lambda-role"
  tags = local.common_tags

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "lambda.amazonaws.com"
        }
      },
    ]
  })
}

resource "aws_iam_role_policy_attachment" "lambda_basic" {
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
  role       = aws_iam_role.lambda_role.name
}

resource "aws_iam_role_policy_attachment" "lambda_bedrock" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonBedrockFullAccess"
  role       = aws_iam_role.lambda_role.name
}

resource "aws_iam_role_policy_attachment" "lambda_s3" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonS3FullAccess"
  role       = aws_iam_role.lambda_role.name
}

# IAM policy for Lambda to access DynamoDB tables
resource "aws_iam_role_policy" "lambda_dynamodb" {
  name = "${local.name_prefix}-lambda-dynamodb-policy"
  role = aws_iam_role.lambda_role.name
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "dynamodb:GetItem",
          "dynamodb:Query",
          "dynamodb:Scan",
          "dynamodb:PutItem",
          "dynamodb:BatchGetItem",
          "dynamodb:BatchWriteItem",
          "dynamodb:DeleteItem",
        ]
        Resource = [
          aws_dynamodb_table.places.arn,
          "${aws_dynamodb_table.places.arn}/index/*",
          aws_dynamodb_table.groomers.arn,
          "${aws_dynamodb_table.groomers.arn}/index/*",
          aws_dynamodb_table.services.arn,
          "${aws_dynamodb_table.services.arn}/index/*",
          aws_dynamodb_table.gallery_photos.arn,
          "${aws_dynamodb_table.gallery_photos.arn}/index/*",
          aws_dynamodb_table.certificates.arn,
          "${aws_dynamodb_table.certificates.arn}/index/*",
          aws_dynamodb_table.grooming_intro.arn,
        ]
      },
    ]
  })
}

# Lambda function
resource "aws_lambda_function" "api" {
  filename         = "${path.module}/../backend/lambda-api-deployment.zip"
  function_name    = "${local.name_prefix}-api"
  role             = aws_iam_role.lambda_role.arn
  handler          = "lambda_handler.handler"
  source_code_hash = filebase64sha256("${path.module}/../backend/lambda-api-deployment.zip")
  runtime          = "python3.12"
  architectures    = ["arm64"]
  timeout          = var.lambda_timeout
  tags             = local.common_tags
  publish          = true

  dynamic "snap_start" {
    for_each = var.environment == "prod" ? [true] : []

    content {
      apply_on = "PublishedVersions"
    }
  }

  environment {
    variables = {
      CORS_ORIGINS                  = var.use_custom_domain ? "https://${var.root_domain},https://www.${var.root_domain}" : "https://${aws_cloudfront_distribution.main.domain_name}"
      S3_BUCKET                     = aws_s3_bucket.memory.id
      USE_S3                        = "true"
      BEDROCK_MODEL_ID              = var.bedrock_model_id
      DYNAMODB_TABLE_PLACES         = aws_dynamodb_table.places.name
      DYNAMODB_TABLE_GROOMERS       = aws_dynamodb_table.groomers.name
      DYNAMODB_TABLE_SERVICES       = aws_dynamodb_table.services.name
      DYNAMODB_TABLE_GALLERY        = aws_dynamodb_table.gallery_photos.name
      DYNAMODB_TABLE_CERTIFICATES   = aws_dynamodb_table.certificates.name
      DYNAMODB_TABLE_GROOMING_INTRO = aws_dynamodb_table.grooming_intro.name
    }
  }

  depends_on = [
    aws_cloudfront_distribution.main,
    aws_dynamodb_table.places,
    aws_dynamodb_table.groomers,
    aws_dynamodb_table.services,
    aws_dynamodb_table.gallery_photos,
    aws_dynamodb_table.certificates,
    aws_dynamodb_table.grooming_intro,
    aws_iam_role_policy.lambda_dynamodb,
  ]
}

resource "aws_lambda_function" "db_setup" {
  filename         = "${path.module}/../backend/lambda-db-setup-deployment.zip"
  function_name    = "${local.name_prefix}-db-setup"
  role             = aws_iam_role.lambda_role.arn
  handler          = "seed_db.lambda_handler"
  source_code_hash = filebase64sha256("${path.module}/../backend/lambda-db-setup-deployment.zip")
  runtime          = "python3.12"
  architectures    = ["arm64"]
  timeout          = 120
  tags             = local.common_tags
  publish          = true

  dynamic "snap_start" {
    for_each = var.environment == "prod" ? [true] : []

    content {
      apply_on = "PublishedVersions"
    }
  }

  environment {
    variables = {
      DYNAMODB_TABLE_PLACES         = aws_dynamodb_table.places.name
      DYNAMODB_TABLE_GROOMERS       = aws_dynamodb_table.groomers.name
      DYNAMODB_TABLE_SERVICES       = aws_dynamodb_table.services.name
      DYNAMODB_TABLE_GALLERY        = aws_dynamodb_table.gallery_photos.name
      DYNAMODB_TABLE_CERTIFICATES   = aws_dynamodb_table.certificates.name
      DYNAMODB_TABLE_GROOMING_INTRO = aws_dynamodb_table.grooming_intro.name
    }
  }

  depends_on = [
    aws_dynamodb_table.places,
    aws_dynamodb_table.groomers,
    aws_dynamodb_table.services,
    aws_dynamodb_table.gallery_photos,
    aws_dynamodb_table.certificates,
    aws_dynamodb_table.grooming_intro,
    aws_iam_role_policy.lambda_dynamodb,
  ]
}

# API Gateway HTTP API
resource "aws_apigatewayv2_api" "main" {
  name          = "${local.name_prefix}-api-gateway"
  protocol_type = "HTTP"
  tags          = local.common_tags

  cors_configuration {
    allow_credentials = false
    allow_headers     = ["*"]
    allow_methods     = ["GET", "POST", "OPTIONS"]
    allow_origins     = ["*"]
    max_age           = 300
  }
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.main.id
  name        = "$default"
  auto_deploy = true
  tags        = local.common_tags

  default_route_settings {
    throttling_burst_limit = var.api_throttle_burst_limit
    throttling_rate_limit  = var.api_throttle_rate_limit
  }
}

resource "aws_apigatewayv2_integration" "lambda" {
  api_id           = aws_apigatewayv2_api.main.id
  integration_type = "AWS_PROXY"
  integration_uri  = aws_lambda_function.api.qualified_arn
}

# API Gateway Routes
resource "aws_apigatewayv2_route" "get_root" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "GET /"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_route" "get_services" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "GET /api/services"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_route" "get_places" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "GET /api/places"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_route" "get_place" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "GET /api/places/{place_id}"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_route" "get_gallery" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "GET /api/gallery"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_route" "get_certificates" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "GET /api/certificates"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_route" "get_grooming_intro" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "GET /api/grooming-intro"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_route" "get_health" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "GET /health"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

# Lambda permission for API Gateway
resource "aws_lambda_permission" "api_gw" {
  statement_id  = "AllowExecutionFromAPIGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  qualifier     = aws_lambda_function.api.version
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.main.execution_arn}/*/*"
}

# CloudFront distribution
resource "aws_cloudfront_distribution" "main" {
  aliases = local.aliases

  viewer_certificate {
    acm_certificate_arn            = var.use_custom_domain ? aws_acm_certificate.site[0].arn : null
    cloudfront_default_certificate = var.use_custom_domain ? false : true
    ssl_support_method             = var.use_custom_domain ? "sni-only" : null
    minimum_protocol_version       = "TLSv1.2_2021"
  }

  origin {
    domain_name = aws_s3_bucket_website_configuration.frontend.website_endpoint
    origin_id   = "S3-${aws_s3_bucket.frontend.id}"

    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "http-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  enabled             = true
  is_ipv6_enabled     = true
  default_root_object = "index.html"
  tags                = local.common_tags

  default_cache_behavior {
    allowed_methods  = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "S3-${aws_s3_bucket.frontend.id}"

    forwarded_values {
      query_string = false
      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = 3600
    max_ttl                = 86400
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  depends_on = [aws_acm_certificate_validation.site]
}

# Optional: Custom domain configuration (only created when use_custom_domain = true)
data "aws_route53_zone" "root" {
  count        = var.use_custom_domain ? 1 : 0
  name         = var.root_domain
  private_zone = false
}

resource "aws_acm_certificate" "site" {
  count                     = var.use_custom_domain ? 1 : 0
  provider                  = aws.us_east_1
  domain_name               = var.root_domain
  subject_alternative_names = ["www.${var.root_domain}"]
  validation_method         = "DNS"
  lifecycle { create_before_destroy = true }
  tags = local.common_tags
}

resource "aws_route53_record" "site_validation" {
  for_each = var.use_custom_domain ? {
    for dvo in aws_acm_certificate.site[0].domain_validation_options :
    dvo.domain_name => dvo
  } : {}

  zone_id         = data.aws_route53_zone.root[0].zone_id
  name            = each.value.resource_record_name
  type            = each.value.resource_record_type
  ttl             = 300
  records         = [each.value.resource_record_value]
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "site" {
  count           = var.use_custom_domain ? 1 : 0
  provider        = aws.us_east_1
  certificate_arn = aws_acm_certificate.site[0].arn
  validation_record_fqdns = [
    for r in aws_route53_record.site_validation : r.fqdn
  ]
}

resource "aws_route53_record" "alias_root" {
  count           = var.use_custom_domain ? 1 : 0
  zone_id         = data.aws_route53_zone.root[0].zone_id
  name            = var.root_domain
  type            = "A"
  allow_overwrite = true

  alias {
    name                   = aws_cloudfront_distribution.main.domain_name
    zone_id                = aws_cloudfront_distribution.main.hosted_zone_id
    evaluate_target_health = false
  }
}

resource "aws_route53_record" "alias_root_ipv6" {
  count           = var.use_custom_domain ? 1 : 0
  zone_id         = data.aws_route53_zone.root[0].zone_id
  name            = var.root_domain
  type            = "AAAA"
  allow_overwrite = true

  alias {
    name                   = aws_cloudfront_distribution.main.domain_name
    zone_id                = aws_cloudfront_distribution.main.hosted_zone_id
    evaluate_target_health = false
  }
}

resource "aws_route53_record" "alias_www" {
  count           = var.use_custom_domain ? 1 : 0
  zone_id         = data.aws_route53_zone.root[0].zone_id
  name            = "www.${var.root_domain}"
  type            = "A"
  allow_overwrite = true

  alias {
    name                   = aws_cloudfront_distribution.main.domain_name
    zone_id                = aws_cloudfront_distribution.main.hosted_zone_id
    evaluate_target_health = false
  }
}

resource "aws_route53_record" "alias_www_ipv6" {
  count           = var.use_custom_domain ? 1 : 0
  zone_id         = data.aws_route53_zone.root[0].zone_id
  name            = "www.${var.root_domain}"
  type            = "AAAA"
  allow_overwrite = true

  alias {
    name                   = aws_cloudfront_distribution.main.domain_name
    zone_id                = aws_cloudfront_distribution.main.hosted_zone_id
    evaluate_target_health = false
  }
}
